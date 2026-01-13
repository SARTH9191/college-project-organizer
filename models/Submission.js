const mongoose = require('mongoose');

const FileSchema = new mongoose.Schema({
  filename: String,
  originalname: String,
  mimetype: String,
  size: Number,
  url: String,
  uploadedAt: { type: Date, default: Date.now }
});

const SubmissionSchema = new mongoose.Schema({
  student_prn: String,
  student_name: String,
  project_id: mongoose.Schema.Types.ObjectId,
  to_faculty_id: Number,
  message: String,
  files: [FileSchema],
  replies: [
    {
      from: String,
      message: String,
      createdAt: { type: Date, default: Date.now }
    }
  ],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.models.Submission || mongoose.model('Submission', SubmissionSchema);
