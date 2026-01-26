import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';

const ChatContext = createContext();

const SOCKET_URL = 'http://localhost:3000'; // Node.js backend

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
            const res = await fetch(`${SOCKET_URL}/api/groups/${user.id}`);
            const data = await res.json();
            setGroups(data);
        } catch (err) {
            console.error("Failed to fetch groups", err);
        }
    };

    const fetchUsers = async () => {
        try {
            const res = await fetch(`${SOCKET_URL}/api/users`);
            const data = await res.json();
            // Filter out current user? Or keep them. Let's keep them but maybe UI renders differently.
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
            const newGroup = await res.json();
            setGroups(prev => [...prev, newGroup]);
            return newGroup;
        } catch (err) {
            console.error("Failed to create group", err);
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
            currentUser: user
        }}>
            {children}
        </ChatContext.Provider>
    );
};

export const useChat = () => useContext(ChatContext);
