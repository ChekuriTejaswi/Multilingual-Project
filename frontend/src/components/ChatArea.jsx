import React, { useRef, useEffect, useState } from 'react';
import { useChat } from '../context/ChatContext';
import MessageInput from './MessageInput';

const ChatArea = () => {
    const { activeChat, messages, currentUser, socket, addMemberToGroup, users } = useChat();
    const messagesEndRef = useRef(null);
    const [showAddMember, setShowAddMember] = useState(false);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    if (!activeChat) {
        return <div className="d-flex h-100 justify-content-center align-items-center text-muted bg-white">
            {/* Blank as requested */}
        </div>;
    }

    const handleAddMember = async (userId) => {
        await addMemberToGroup(activeChat.id, userId);
        setShowAddMember(false);
    }

    return (
        <>
            {/* Header */}
            <div className="p-3 d-flex justify-content-between align-items-center shadow-sm chat-header">
                <div>
                    <h5 className="mb-0 fw-bold">{activeChat.name}</h5>
                    <div className="small text-muted">
                        3 of {activeChat.members?.length || 4} members online
                    </div>
                </div>
                {activeChat.type === 'group' && (
                    <button className="btn btn-outline-secondary btn-sm" style={{ borderColor: '#2b2f36', color: '#aab0b8' }}>
                        <i className="bi bi-people"></i> Members
                    </button>
                )}
            </div>

            {/* Messages Area */}
            <div className="flex-grow-1 overflow-auto p-4 chat-messages d-flex flex-column">
                {messages.map((msg, index) => {
                    const isOwn = String(msg.senderId) === String(currentUser.id);
                    return (
                        <div key={index} className={`d-flex mb-4 ${isOwn ? 'justify-content-end' : 'justify-content-start'}`}>
                            {!isOwn && (
                                <div className="rounded-circle bg-secondary text-white d-flex justify-content-center align-items-center me-3 mt-1" style={{ width: '36px', height: '36px' }}>
                                    {msg.senderName?.charAt(0).toUpperCase()}
                                </div>
                            )}
                            <div style={{ maxWidth: '75%' }}>
                                {!isOwn && <div className="message-sender text-muted ms-1">{msg.senderName} <span className="badge bg-dark border border-secondary ms-2">{msg.language}</span> <span className="small text-muted ms-2">10:30 AM</span></div>}

                                <div className={`message-bubble ${isOwn ? 'mine' : 'other'} shadow-sm`}>
                                    {msg.content}
                                    {!isOwn && msg.originalContent && (
                                        <div className="translation-text">
                                            Original: {msg.originalContent}
                                        </div>
                                    )}
                                </div>
                                {isOwn && <div className="message-sender text-muted text-end me-1 mt-1">
                                    You <span className="badge bg-dark border border-secondary ms-2">English</span> <span className="small text-muted ms-2">10:33 AM</span>
                                </div>}
                            </div>
                            {isOwn && (
                                <div className="rounded-circle bg-primary text-white d-flex justify-content-center align-items-center ms-3 mt-1" style={{ width: '36px', height: '36px' }}>
                                    DU
                                </div>
                            )}
                        </div>
                    )
                })}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Components */}
            <MessageInput />
        </>
    );
};

export default ChatArea;
