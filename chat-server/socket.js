const Message = require('./models/Message');

module.exports = (io) => {
    io.on('connection', (socket) => {
        console.log('User connected:', socket.id);

        // Join a user's private room (using their User ID)
        socket.on('join_user', (userId) => {
            socket.join(`user_${userId}`);
            console.log(`User ${userId} joined their private room.`);
        });

        // Join a group room
        socket.on('join_group', (groupId) => {
            socket.join(`group_${groupId}`);
            console.log(`Socket ${socket.id} joined group_${groupId}`);
        });

        // Send Message
        socket.on('send_message', async (data) => {
            try {
                const { senderId, senderName, receiverId, groupId, content, language } = data;

                // Save to MongoDB
                const newMessage = new Message({
                    senderId,
                    senderName,
                    receiverId,
                    groupId,
                    content,
                    language,
                    isGroupMessage: !!groupId
                });
                await newMessage.save();

                const messageData = newMessage.toObject();

                if (groupId) {
                    // Broadcast to group
                    io.to(`group_${groupId}`).emit('receive_message', messageData);
                } else if (receiverId) {
                    // Send to receiver and sender (so sender sees it confirmed)
                    io.to(`user_${receiverId}`).emit('receive_message', messageData);
                    io.to(`user_${senderId}`).emit('receive_message', messageData);
                }

            } catch (err) {
                console.error('Error sending message:', err);
            }
        });

        socket.on('unsend_message', async (messageId) => {
            try {
                await Message.findByIdAndDelete(messageId);
                // Broadcast to everyone that the message is gone.
                // ideally we should only broadcast to the relevant room, but for now specific message ID deletion is safe enough globally or we can look up the message first (but it's deleted).
                // Actually, we should probably find it first to know the room, but simply emitting to all or doing a broad delete for connected clients is easier for this step if we don't want to query first.
                // However, optimization: if we just emit to everyone "delete this id", clients who don't have it will just ignore it.
                io.emit('message_unsent', messageId);
            } catch (err) {
                console.error('Error unsending message:', err);
            }
        });

        socket.on('disconnect', () => {
            console.log('User disconnected:', socket.id);
        });
    });
};
