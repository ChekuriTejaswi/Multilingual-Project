const mongoose = require('mongoose');

const MessageSchema = new mongoose.Schema({
    senderId: { type: Number, required: true },
    senderName: { type: String, required: true },
    receiverId: { type: Number }, // For private chats
    groupId: { type: mongoose.Schema.Types.ObjectId, ref: 'Group' }, // For group chats
    content: { type: String, required: true },
    language: { type: String, default: 'English' },
    originalContent: { type: String }, // In case you implemented translation later
    timestamp: { type: Date, default: Date.now },
    isGroupMessage: { type: Boolean, default: false }
});

module.exports = mongoose.model('Message', MessageSchema);
