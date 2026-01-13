/**
 * Project Model
 * Represents a student project in the system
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

const ProofFileSchema = new mongoose.Schema({
    filename: String,
    mimetype: String,
    url: String,
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Faculty' },
    uploadedAt: { type: Date, default: Date.now }
});

const ProjectSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Project title is required'],
        trim: true
    },
    description: {
        type: String,
        required: [true, 'Project description is required']
    },
    semester: {
        type: Number,
        min: 1,
        max: 8
    },
    year: Number,
    subject: String,
    student_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Student',
        required: [true, 'Student ID is required']
    },
    // Legacy faculty_id kept for backward compatibility
    faculty_id: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'Faculty' 
    },
    assignedFaculty: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'Faculty' 
    },
    faculty_name: String,
    domain: String,
    student_year: {
        type: String,
        enum: ['FY', 'SY', 'TY', 'BTech']
    },
    department: String,
    division: String,
    group_no: Number,
    problem_statement: String,
    status: {
        type: String,
        enum: [
            // New lifecycle states
            'draft', 'submitted', 'needs_correction', 'approved', 'patented', 'public',
            // Legacy values for backward compatibility
            'Draft', 'Submitted', 'Under Review', 'Approved', 'Rejected', 'Patented', 'Published'
        ],
        default: 'draft'
    },
    github_link: {
        type: String,
        validate: {
            validator: function(v) {
                if (!v) return true;
                return /^https?:\/\/(www\.)?github\.com\/.+/.test(v);
            },
            message: 'Please enter a valid GitHub URL'
        }
    },
    youtube_link: String,
    doi: String,
    files: [FileSchema],
    feedback: String,
    reviewer_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Faculty'
    },
    needsReapproval: { 
        type: Boolean, 
        default: false 
    },
    changeNotification: { 
        type: Boolean, 
        default: false 
    },
    proofFiles: [ProofFileSchema],
    lastEditedBy: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'Student' 
    },
    patent_details: {
        patent_number: String,
        patent_date: Date
    },
    submitted_at: Date,
    reviewed_at: Date,
    patented_at: Date,
    publishedAt: Date,
    mysql_project_id: Number,
    isPublic: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

// Index for efficient queries
ProjectSchema.index({ student_id: 1 });
ProjectSchema.index({ assignedFaculty: 1 });
ProjectSchema.index({ status: 1 });
ProjectSchema.index({ department: 1 });

module.exports = mongoose.models.Project || mongoose.model('Project', ProjectSchema);
