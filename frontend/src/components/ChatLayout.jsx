import React from 'react';
import Sidebar from './Sidebar';
import ChatArea from './ChatArea';
import 'bootstrap/dist/css/bootstrap.min.css';

const ChatLayout = ({ onLogout }) => {
    return (
        <div className="container-fluid vh-100 d-flex flex-column overflow-hidden p-0">
            <div className="row g-0 flex-grow-1 overflow-hidden">
                {/* Left Panel: Sidebar */}
                <div className="col-md-3 col-lg-2 chat-sidebar d-flex flex-column">
                    <Sidebar />
                </div>

                {/* Center Panel: Chat Area */}
                <div className="col-md-9 col-lg-10 chat-main d-flex flex-column position-relative h-100 overflow-hidden">
                    <ChatArea onLogout={onLogout} />
                </div>
            </div>
        </div>
    );
};

export default ChatLayout;
