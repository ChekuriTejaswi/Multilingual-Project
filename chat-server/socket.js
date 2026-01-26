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

        socket.on('disconnect', () => {
            console.log('User disconnected:', socket.id);
        });
    });
};
