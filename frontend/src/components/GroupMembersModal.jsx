import React from 'react';
import { useChat } from '../context/ChatContext';

const GroupMembersModal = ({ onClose }) => {
    const { activeChat, users } = useChat();

    // specific to MySQL IDs (numbers) vs MongoDB IDs (if any mismatch, but typically numbers here)
    // activeChat.members should be an array of user IDs
    const groupMembers = users.filter(user => activeChat?.members?.includes(user.id));

    return (
        <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
            <div className="modal-dialog modal-dialog-centered">
                <div className="modal-content">
                    <div className="modal-header">
                        <h5 className="modal-title">Members of {activeChat?.name}</h5>
                        <button type="button" className="btn-close" onClick={onClose}></button>
                    </div>
                    <div className="modal-body">
                        <div className="list-group" style={{ maxHeight: '300px', overflowY: 'auto' }}>
                            {groupMembers.length === 0 ? (
                                <div className="text-center text-muted p-3">No members found.</div>
                            ) : (
                                groupMembers.map(member => (
                                    <div key={member.id} className="list-group-item d-flex align-items-center">
                                        <div className="rounded-circle bg-secondary text-white d-flex justify-content-center align-items-center me-3" style={{ width: '40px', height: '40px' }}>
                                            {(member.name || member.username).charAt(0).toUpperCase()}
                                        </div>
                                        <div>
                                            <h6 className="mb-0 fw-bold">{member.name || member.username}</h6>
                                            <small className="text-muted">{member.email}</small>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                    <div className="modal-footer">
                        <button type="button" className="btn btn-secondary" onClick={onClose}>Close</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default GroupMembersModal;
