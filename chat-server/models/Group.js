const mongoose = require('mongoose');

const GroupSchema = new mongoose.Schema({
    name: { type: String, required: true },
    members: [{ type: Number }] // Array of MySQL User IDs
});

module.exports = mongoose.model('Group', GroupSchema);
