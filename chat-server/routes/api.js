const express = require('express');
const router = express.Router();
const sql = require('../config/sql');
const Group = require('../models/Group');
const Message = require('../models/Message');

// Fetch all users from MySQL (for search/add)
router.get('/users', async (req, res) => {
    try {
        const [rows] = await sql.query('SELECT id, name, username, email FROM users');
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
});

// Create a new group
router.post('/groups', async (req, res) => {
    try {
        const { name, members } = req.body; // members is array of user IDs
        if (!name || !members) return res.status(400).json({ error: 'Missing name or members' });

        const group = new Group({ name, members });
        await group.save();
        res.json(group);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to create group' });
    }
});

// Delete a group
router.delete('/groups/:groupId', async (req, res) => {
    try {
        const { groupId } = req.params;
        console.log(`Attempting to delete group with ID: ${groupId}`);

        const deletedGroup = await Group.findByIdAndDelete(groupId);
        if (!deletedGroup) {
            console.log(`Group not found with ID: ${groupId}`);
            return res.status(404).json({ error: 'Group not found' });
        }

        await Message.deleteMany({ groupId: groupId });
        console.log(`Successfully deleted group: ${groupId}`);
        res.json({ message: 'Group deleted successfully' });
    } catch (err) {
        console.error("Error deleting group:", err);
        res.status(500).json({ error: 'Failed to delete group' });
    }
});

// Get groups for a user
router.get('/groups/:userId', async (req, res) => {
    try {
        const userId = parseInt(req.params.userId);
        const groups = await Group.find({ members: userId });
        res.json(groups);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch groups' });
    }
});

// Add member to group
router.post('/groups/:groupId/members', async (req, res) => {
    try {
        const { userId } = req.body;
        const group = await Group.findById(req.params.groupId);
        if (!group) return res.status(404).json({ error: 'Group not found' });

        if (!group.members.includes(userId)) {
            group.members.push(userId);
            await group.save();
        }
        res.json(group);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to add member' });
    }
});

// Get Group Messages
router.get('/messages/group/:groupId', async (req, res) => {
    try {
        const messages = await Message.find({ groupId: req.params.groupId }).sort({ timestamp: 1 });
        res.json(messages);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch messages' });
    }
});

// Get Private Messages
router.get('/messages/private/:userId1/:userId2', async (req, res) => {
    try {
        const user1 = parseInt(req.params.userId1);
        const user2 = parseInt(req.params.userId2);

        const messages = await Message.find({
            $or: [
                { senderId: user1, receiverId: user2 },
                { senderId: user2, receiverId: user1 }
            ]
        }).sort({ timestamp: 1 });

        res.json(messages);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch messages' });
    }
});

module.exports = router;
