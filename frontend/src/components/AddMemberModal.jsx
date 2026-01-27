import React, { useState } from 'react';
import { useChat } from '../context/ChatContext';

const AddMemberModal = ({ onClose }) => {
    const { users, currentUser, activeChat, addMemberToGroup } = useChat();
    const [selectedUsers, setSelectedUsers] = useState([]);

    const toggleUser = (userId) => {
        if (selectedUsers.includes(userId)) {
            setSelectedUsers(prev => prev.filter(id => id !== userId));
        } else {
            setSelectedUsers(prev => [...prev, userId]);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (selectedUsers.length > 0 && activeChat) {
            // Add members sequentially or change backend to accept array.
            // Current backend (from context) only accepts one userId per call unless updated.
            // Context addMemberToGroup takes (groupId, userId).
            // Let's loop for now as per context definition.
            for (const userId of selectedUsers) {
                await addMemberToGroup(activeChat.id, userId);
            }
            onClose();
        }
    };

    // Filter users: exclude current user and users already in the group
    const availableUsers = users.filter(user =>
        user.id !== currentUser.id &&
        (!activeChat?.members || !activeChat.members.includes(user.id))
    );

    return (
        <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
            <div className="modal-dialog modal-dialog-centered">
                <div className="modal-content">
                    <div className="modal-header">
                        <h5 className="modal-title">Add Members to {activeChat?.name}</h5>
                        <button type="button" className="btn-close" onClick={onClose}></button>
                    </div>
                    <form onSubmit={handleSubmit}>
                        <div className="modal-body">
                            <div className="mb-3">
                                <label className="form-label">Select Users</label>
                                <div className="list-group" style={{ maxHeight: '200px', overflowY: 'auto' }}>
                                    {availableUsers.length === 0 ? (
                                        <div className="text-muted text-center p-3">
                                            No eligible users found.
                                        </div>
                                    ) : (
                                        availableUsers.map(user => (
                                            <label key={user.id} className="list-group-item d-flex gap-2 cursor-pointer">
                                                <input
                                                    className="form-check-input flex-shrink-0"
                                                    type="checkbox"
                                                    checked={selectedUsers.includes(user.id)}
                                                    onChange={() => toggleUser(user.id)}
                                                    style={{ cursor: 'pointer' }}
                                                />
                                                <span>
                                                    {user.name || user.username}
                                                    <small className="d-block text-muted">{user.email}</small>
                                                </span>
                                            </label>
                                        ))
                                    )}
                                </div>
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
                            <button type="submit" className="btn btn-primary" disabled={selectedUsers.length === 0}>Add Members</button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default AddMemberModal;
