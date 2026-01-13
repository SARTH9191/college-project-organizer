/**
 * Submission Model
 * Represents a student submission to faculty
 */

const mongoose = require('mongoose');

const FileSchema = new mongoose.Schema({
    filename: String,
    originalname: String,
    mimetype: String,
    size: Number,
    url: String,
    uploadedAt: { type: Date, default: Date.now }
});

const ReplySchema = new mongoose.Schema({
    from: {
        type: String,
        required: true
    },
    message: {
        type: String,
        required: true
    },
    createdAt: { 
        type: Date, 
        default: Date.now 
    }
});

const SubmissionSchema = new mongoose.Schema({
    student_prn: String,
    student_name: String,
    project_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Project'
    },
    to_faculty_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Faculty'
    },
    message: String,
    files: [FileSchema],
    replies: [ReplySchema],
    status: {
        type: String,
        enum: ['pending', 'reviewed', 'closed'],
        default: 'pending'
    }
}, {
    timestamps: true
});

// Index for efficient queries
SubmissionSchema.index({ project_id: 1 });
SubmissionSchema.index({ to_faculty_id: 1 });

module.exports = mongoose.models.Submission || mongoose.model('Submission', SubmissionSchema);
