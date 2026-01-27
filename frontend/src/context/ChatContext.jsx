import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';
import { getUsers } from '../api';

const ChatContext = createContext();

const SOCKET_URL = 'http://localhost:5000'; // Node.js backend

export const ChatProvider = ({ children, user }) => {
    const [socket, setSocket] = useState(null);
    const [activeChat, setActiveChat] = useState(null); // { type: 'group'|'user', id: number|string, name: string }
    const [messages, setMessages] = useState([]);
    const [groups, setGroups] = useState([]);
    const [users, setUsers] = useState([]); // All users from MySQL

    // Connect to Socket on mount (if user exists)
    useEffect(() => {
        if (user) {
            const newSocket = io(SOCKET_URL);
            setSocket(newSocket);

            newSocket.emit('join_user', user.id);

            newSocket.on('receive_message', (message) => {
                setMessages((prev) => [...prev, message]);
            });

            newSocket.on('message_unsent', (messageId) => {
                setMessages((prev) => prev.filter(msg => msg._id !== messageId));
            });

            return () => newSocket.close();
        }
    }, [user]);

    // Fetch initial data
    useEffect(() => {
        if (user) {
            fetchGroups();
            fetchUsers();
        }
    }, [user]);

    // Load messages when active chat changes
    useEffect(() => {
        if (activeChat) {
            fetchMessages();
            if (activeChat.type === 'group' && socket) {
                socket.emit('join_group', activeChat.id);
            }
        } else {
            setMessages([]);
        }
    }, [activeChat, socket]);

    const fetchGroups = async () => {
        try {
            const res = await fetch(`${SOCKET_URL}/api/groups/${user.id}`, { cache: 'no-store' });
            const data = await res.json();
            setGroups(data);
        } catch (err) {
            console.error("Failed to fetch groups", err);
        }
    };

    const fetchUsers = async () => {
        try {
            const data = await getUsers();
            setUsers(data);
        } catch (err) {
            console.error("Failed to fetch users", err);
        }
    };

    const fetchMessages = async () => {
        try {
            let url = '';
            if (activeChat.type === 'group') {
                url = `${SOCKET_URL}/api/messages/group/${activeChat.id}`;
            } else {
                url = `${SOCKET_URL}/api/messages/private/${user.id}/${activeChat.id}`;
            }
            const res = await fetch(url);
            const data = await res.json();
            setMessages(data);
        } catch (err) {
            console.error("Failed to fetch messages", err);
        }
    };

    const sendMessage = (content, language = 'English') => {
        if (socket && activeChat) {
            const messageData = {
                senderId: user.id,
                senderName: user.name || user.username,
                content,
                language,
                groupId: activeChat.type === 'group' ? activeChat.id : null,
                receiverId: activeChat.type === 'user' ? activeChat.id : null
            };
            socket.emit('send_message', messageData);
        }
    };

    const createGroup = async (name, memberIds) => {
        try {
            const res = await fetch(`${SOCKET_URL}/api/groups`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, members: [...memberIds, user.id] })
            });

            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.error || 'Failed to create group');
            }

            const newGroup = await res.json();
            setGroups(prev => [...prev, newGroup]);
            return newGroup;
        } catch (err) {
            console.error("Failed to create group", err);
            alert(`Failed to create group: ${err.message}`);
        }
    };

    const deleteGroup = async (groupId) => {
        try {
            const res = await fetch(`${SOCKET_URL}/api/groups/${groupId}`, {
                method: 'DELETE',
            });

            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.error || 'Failed to delete group on server');
            }

            setGroups(prev => prev.filter(g => g._id !== groupId));
            if (activeChat?.id === groupId) {
                setActiveChat(null);
            }
        } catch (err) {
            console.error("Failed to delete group:", err);
            alert(`Error deleting group: ${err.message}`);
        }
    };

    const addMemberToGroup = async (groupId, userId) => {
        try {
            const res = await fetch(`${SOCKET_URL}/api/groups/${groupId}/members`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId })
            });
            // Ideally re-fetch or update local state
            fetchGroups(); // lazy way
        } catch (err) {
            console.error("Failed to add member", err);
        }
    };

    const unsendMessage = (messageId) => {
        if (socket) {
            socket.emit('unsend_message', messageId);
        }
    };

    const translateMessage = (messageId, targetLang) => {
        // Placeholder for now
        console.log(`Translating message ${messageId} to ${targetLang}`);
    };

    return (
        <ChatContext.Provider value={{
            socket,
            activeChat,
            setActiveChat,
            messages,
            groups,
            users,
            sendMessage,
            createGroup,
            addMemberToGroup,
            deleteGroup,
            unsendMessage,
            translateMessage,
            currentUser: user
        }}>
            {children}
        </ChatContext.Provider>
    );
};

export const useChat = () => useContext(ChatContext);
