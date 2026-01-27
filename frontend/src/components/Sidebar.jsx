import React, { useState, useEffect } from 'react';
import { useChat } from '../context/ChatContext';
import NewGroupModal from './NewGroupModal';
import AddMemberModal from './AddMemberModal';
import { getUsers } from '../api';

const Sidebar = () => {
    const { groups, setActiveChat, activeChat, deleteGroup } = useChat();
    const [showModal, setShowModal] = useState(false);
    const [showAddMemberModal, setShowAddMemberModal] = useState(false);
    const [allUsers, setAllUsers] = useState([]);
    const [loadingUsers, setLoadingUsers] = useState(true);

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const users = await getUsers();
                setAllUsers(users);
            } catch (err) {
                console.error("Failed to fetch users", err);
            } finally {
                setLoadingUsers(false);
            }
        };

        fetchUsers();
    }, []);

    return (
        <div className="d-flex flex-column h-100">
            {/* Header */}
            <div className="p-4 d-flex justify-content-between align-items-center sidebar-header">
                <h4 className="mb-0 fw-bold">Groups</h4>
                <button className="btn btn-sm new-group-btn shadow-sm" onClick={() => setShowModal(true)}>
                    + New Group
                </button>
            </div>

            <div className="px-3 mb-3">
                <div className="px-3 mb-3">
                    <button
                        className="btn btn-outline-secondary w-100 text-start btn-sm"
                        style={{ borderColor: '#2b2f36', color: '#aab0b8' }}
                        onClick={() => {
                            if (activeChat && activeChat.type === 'group') {
                                setShowAddMemberModal(true);
                            } else {
                                alert("Please select a group to add members to.");
                            }
                        }}
                    >
                        <i className="bi bi-person-plus me-2"></i> Add Member to Group
                    </button>
                </div>
            </div>

            {/* Groups List */}
            <div className="flex-grow-1 overflow-auto px-3 pb-3">
                <div className="list-group mb-4">
                    {groups.map(group => {
                        const isActive = activeChat?.id === group._id;
                        return (
                            <button
                                key={group._id}
                                className={`list-group-item sidebar-group-item rounded mb-2 d-flex flex-column align-items-start ${isActive ? 'active' : ''}`}
                                onClick={() => setActiveChat({ type: 'group', id: group._id, name: group.name, members: group.members })}
                            >
                                <div className="d-flex w-100 justify-content-between align-items-center">
                                    <h5 className="mb-1 fw-bold">{group.name}</h5>
                                    <div className="d-flex align-items-center gap-2">
                                        <button
                                            className={`btn btn-link p-0 ${isActive ? 'text-danger' : 'text-white'}`}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                if (window.confirm('Are you sure you want to delete this group?')) {
                                                    deleteGroup(group._id);
                                                }
                                            }}
                                            style={{ fontSize: '0.9rem' }}
                                        >
                                            <i className="bi bi-trash"></i>
                                        </button>
                                    </div>
                                </div>
                                <div className="small mt-1 d-flex align-items-center" style={{ opacity: 0.6, fontSize: '0.75rem' }}>
                                    <i className="bi bi-people me-1"></i> {group.members?.length || 0} members
                                </div>
                            </button>
                        );
                    })}
                </div>

                <h6 className="text-white text-uppercase small mb-3 px-2">Direct Messages</h6>
                <div className="list-group">
                    {loadingUsers ? (
                        <div className="text-center text-white small py-3">Loading users...</div>
                    ) : allUsers.length === 0 ? (
                        <div className="text-center text-white small py-3" style={{ opacity: 0.7 }}>No other users found.</div>
                    ) : (
                        allUsers.map(user => {
                            const isActive = activeChat?.type === 'user' && activeChat?.id === user.id;
                            return (
                                <button
                                    key={user.id}
                                    className={`list-group-item sidebar-group-item rounded mb-2 d-flex align-items-center ${isActive ? 'active' : ''}`}
                                    onClick={() => setActiveChat({ type: 'user', id: user.id, name: user.name || user.username })}
                                >
                                    <div className="rounded-circle bg-secondary text-white d-flex justify-content-center align-items-center me-3" style={{ width: '40px', height: '40px' }}>
                                        {(user.name || user.username).charAt(0).toUpperCase()}
                                    </div>
                                    <div className="d-flex flex-column align-items-start">
                                        <h6 className="mb-0 fw-bold">{user.name || user.username}</h6>
                                        <span className="small text-muted" style={{ color: 'white', fontSize: '0.75rem' }}>{user.email}</span>
                                    </div>
                                </button>
                            );
                        })
                    )}
                </div>
            </div>

            {showModal && <NewGroupModal onClose={() => setShowModal(false)} />}
            {showAddMemberModal && <AddMemberModal onClose={() => setShowAddMemberModal(false)} />}
        </div>
    );
};

export default Sidebar;
