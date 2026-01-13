/**
 * GroupMember Model
 * Represents a member of a project group
 */

const mongoose = require('mongoose');

const GroupMemberSchema = new mongoose.Schema({
    group_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Group',
        required: [true, 'Group ID is required']
    },
    name: {
        type: String,
        required: [true, 'Name is required'],
        trim: true
    },
    email: {
        type: String,
        trim: true,
        lowercase: true
    },
    department: String,
    division: String,
    year: String
}, {
    timestamps: true
});

module.exports = mongoose.models.GroupMember || mongoose.model('GroupMember', GroupMemberSchema);
