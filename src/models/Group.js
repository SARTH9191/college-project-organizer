/**
 * Group Model
 * Represents a project group
 */

const mongoose = require('mongoose');

const GroupSchema = new mongoose.Schema({
    group_name: {
        type: String,
        required: [true, 'Group name is required'],
        trim: true
    },
    project_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Project'
    }
}, {
    timestamps: true
});

module.exports = mongoose.models.Group || mongoose.model('Group', GroupSchema);
