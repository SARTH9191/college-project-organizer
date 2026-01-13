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
    required: true
  },
  description: {
    type: String,
    required: true
  },
  semester: Number,
  year: Number,
  subject: String,
  student_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true
  },
  // Legacy faculty_id kept for backward compatibility; use assignedFaculty
  faculty_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Faculty' },
  assignedFaculty: { type: mongoose.Schema.Types.ObjectId, ref: 'Faculty' },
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
  // New lifecycle states; include legacy values to avoid migration breakage
  status: {
    type: String,
    enum: ['draft','submitted','needs_correction','approved','patented','public','Draft','Submitted','Under Review','Approved','Rejected','Patented'],
    default: 'draft'
  },
  github_link: String,
  youtube_link: String,
  // For published papers/articles
  doi: String,
  files: [FileSchema],
  feedback: String,
  reviewer_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  needsReapproval: { type: Boolean, default: false },
  changeNotification: { type: Boolean, default: false },
  proofFiles: [ProofFileSchema],
  lastEditedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Student' },
  patent_details: {
    patent_number: String,
    patent_date: Date
  },
  submitted_at: Date,
  reviewed_at: Date,
  patented_at: Date,
  publishedAt: Date,
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.models.Project || mongoose.model('Project', ProjectSchema);
