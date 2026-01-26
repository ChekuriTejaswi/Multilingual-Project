import React, { useState } from 'react';
import { useChat } from '../context/ChatContext';

const MessageInput = () => {
    const [text, setText] = useState('');
    const [language, setLanguage] = useState('English');
    const { sendMessage } = useChat();

    const handleSubmit = (e) => {
        e.preventDefault();
        if (text.trim()) {
            sendMessage(text.trim(), language);
            setText('');
        }
    };

    return (
        <div className="chat-input-area">
            <form onSubmit={handleSubmit} className="d-flex gap-2">
                <select
                    className="form-select w-auto bg-dark text-white border-secondary"
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    style={{ maxWidth: '120px' }}
                >
                    <option value="English">English</option>
                    <option value="Spanish">Spanish</option>
                    <option value="French">French</option>
                    <option value="German">German</option>
                    <option value="Chinese">Chinese</option>
                </select>
                <input
                    type="text"
                    className="form-control chat-input"
                    placeholder="Type in English..."
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                />
                <button type="submit" className="btn btn-light"><i className="bi bi-send-fill"></i></button>
            </form>
        </div>
    );
};

export default MessageInput;
