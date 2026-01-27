import React, { useRef, useEffect, useState } from 'react';
import { useChat } from '../context/ChatContext';
import MessageInput from './MessageInput';
import GroupMembersModal from './GroupMembersModal';

const ChatArea = ({ onLogout }) => {
    const { activeChat, messages, currentUser, socket, addMemberToGroup, users, unsendMessage, translateMessage } = useChat();
    const messagesEndRef = useRef(null);
    const [showAddMember, setShowAddMember] = useState(false); // Can be removed if unused or kept for future
    const [showMembersModal, setShowMembersModal] = useState(false);
    const [contextMenu, setContextMenu] = useState({ visible: false, x: 0, y: 0, message: null });

    const handleContextMenu = (e, msg) => {
        e.preventDefault();
        setContextMenu({
            visible: true,
            x: e.pageX,
            y: e.pageY,
            message: msg
        });
    };

    const handleCloseContextMenu = () => {
        setContextMenu({ ...contextMenu, visible: false });
    };

    const handleUnsend = () => {
        if (contextMenu.message) {
            unsendMessage(contextMenu.message._id);
        }
        handleCloseContextMenu();
    };

    const handleTranslate = () => {
        // No-op for now as requested
        handleCloseContextMenu();
    };

    useEffect(() => {
        const handleClick = () => handleCloseContextMenu();
        document.addEventListener('click', handleClick);
        return () => document.removeEventListener('click', handleClick);
    }, [contextMenu]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    if (!activeChat) {
        return <div className="d-flex h-100 justify-content-center align-items-center text-muted bg-white position-relative">
            <div className="position-absolute top-0 end-0 p-3">
                <button className="btn btn-outline-danger btn-sm" onClick={onLogout}>
                    <i className="bi bi-box-arrow-right"></i> Logout
                </button>
            </div>
            <div className="text-center">
                <h5>Select a chat to start messaging</h5>
            </div>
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
                </div>
                <div className="d-flex align-items-center gap-2">
                    {activeChat.type === 'group' && (
                        <button
                            className="btn btn-outline-secondary btn-sm"
                            style={{ borderColor: '#2b2f36', color: '#aab0b8' }}
                            onClick={() => setShowMembersModal(true)}
                        >
                            <i className="bi bi-people"></i> Members
                        </button>
                    )}
                    <button className="btn btn-outline-danger btn-sm" onClick={onLogout}>
                        <i className="bi bi-box-arrow-right"></i> Logout
                    </button>
                </div>
            </div>

            {/* Messages Area */}
            <div className="flex-grow-1 overflow-auto p-4 chat-messages d-flex flex-column" style={{ minHeight: 0 }}>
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

                                <div className={`message-bubble ${isOwn ? 'mine' : 'other'} shadow-sm`} onContextMenu={(e) => handleContextMenu(e, msg)}>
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

            {/* Context Menu */}
            {contextMenu.visible && (
                <div
                    style={{
                        top: contextMenu.y,
                        left: contextMenu.x,
                        position: 'fixed',
                        zIndex: 1000,
                        minWidth: '150px'
                    }}
                    className="bg-white border rounded shadow-sm py-1"
                >
                    <ul className="list-unstyled mb-0">
                        {contextMenu.message && String(contextMenu.message.senderId) === String(currentUser.id) && (
                            <li>
                                <button className="dropdown-item px-3 py-2 text-dark" onClick={handleUnsend} style={{ cursor: 'pointer', color: 'black' }}>
                                    <i className="bi bi-trash me-2"></i> Unsend
                                </button>
                            </li>
                        )}
                        <li>
                            <button className="dropdown-item px-3 py-2 text-dark" onClick={handleTranslate} style={{ cursor: 'pointer', color: 'black' }}>
                                <i className="bi bi-translate me-2"></i> Translate
                            </button>
                        </li>
                    </ul>
                </div>
            )}

            {showMembersModal && <GroupMembersModal onClose={() => setShowMembersModal(false)} />}
        </>
    );
};

export default ChatArea;
