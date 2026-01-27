import React, { useState } from 'react';
import { useChat } from '../context/ChatContext';

const NewGroupModal = ({ onClose }) => {
    const { users, currentUser, createGroup } = useChat();
    const [groupName, setGroupName] = useState('');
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
        if (groupName && selectedUsers.length > 0) {
            await createGroup(groupName, selectedUsers);
            onClose();
        }
    };

    return (
        <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
            <div className="modal-dialog modal-dialog-centered">
                <div className="modal-content">
                    <div className="modal-header">
                        <h5 className="modal-title">Create New Group</h5>
                        <button type="button" className="btn-close" onClick={onClose}></button>
                    </div>
                    <form onSubmit={handleSubmit}>
                        <div className="modal-body">
                            <div className="mb-3">
                                <label className="form-label">Group Name</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    value={groupName}
                                    onChange={(e) => setGroupName(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="mb-3">
                                <label className="form-label">Add Members</label>
                                <div className="list-group" style={{ maxHeight: '200px', overflowY: 'auto' }}>
                                    {users.filter(u => u.id !== currentUser.id).length === 0 ? (
                                        <div className="text-muted text-center p-3">
                                            No other users found.
                                        </div>
                                    ) : (
                                        users.filter(u => u.id !== currentUser.id).map(user => (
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
                            <button type="submit" className="btn btn-primary" disabled={!groupName || selectedUsers.length === 0}>Create Group</button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default NewGroupModal;
