/**
 * API Routes
 * Handles student, faculty, group, and submission CRUD operations
 */

const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const { auth, checkRole, requireAdmin } = require('../middleware/auth');
const { catchAsync } = require('../middleware/errorHandler');
const { isMongoConnected } = require('../config/database');
const Student = require('../models/Student');
const Faculty = require('../models/Faculty');
const Group = require('../models/Group');
const GroupMember = require('../models/GroupMember');
const Submission = require('../models/Submission');
const { getPagination } = require('../utils/helpers');

// File upload configuration for submissions
const uploadsDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadsDir),
    filename: (req, file, cb) => {
        const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
        const ext = path.extname(file.originalname);
        cb(null, `${unique}${ext}`);
    }
});
const upload = multer({ storage });

// ============================================
// STUDENTS
// ============================================

/**
 * GET /api/students
 * List all students (Admin only)
 */
router.get('/students', auth, checkRole(['admin', 'faculty']), catchAsync(async (req, res) => {
    // Try MySQL first
    if (req.app.locals.db) {
        try {
            const [results] = await req.app.locals.db.query(
                'SELECT student_id, prn, name, email, department, year, division, phone FROM Students'
            );
            return res.json(results);
        } catch (err) {
            console.error('MySQL error:', err.message);
        }
    }

    // Fallback to MongoDB
    if (!isMongoConnected()) {
        return res.status(503).json({ error: 'No database connection available' });
    }

    const students = await Student.find().select('-password').lean();
    res.json(students);
}));

/**
 * GET /api/students/:id
 * Get a single student
 */
router.get('/students/:id', auth, catchAsync(async (req, res) => {
    const student = await Student.findById(req.params.id).select('-password');
    if (!student) {
        return res.status(404).json({ error: 'Student not found' });
    }
    res.json(student);
}));

// ============================================
// FACULTY
// ============================================

/**
 * GET /api/faculty
 * List all faculty
 */
router.get('/faculty', catchAsync(async (req, res) => {
    // Try MongoDB first (preferred source)
    if (isMongoConnected()) {
        try {
            const faculty = await Faculty.find({ isActive: { $ne: false } })
                .select('-password')
                .lean();
            return res.json(faculty);
        } catch (err) {
            console.error('MongoDB error:', err.message);
        }
    }

    // Fallback to MySQL
    if (req.app.locals.db) {
        try {
            const [results] = await req.app.locals.db.query(
                'SELECT faculty_id, name, email, department, phone FROM Faculty WHERE is_active = 1 OR is_active IS NULL'
            );
            return res.json(results);
        } catch (err) {
            return res.status(500).json({ error: err.message });
        }
    }

    return res.status(503).json({ error: 'No database connection available' });
}));

/**
 * GET /api/faculty/:id
 * Get a single faculty member
 */
router.get('/faculty/:id', catchAsync(async (req, res) => {
    const faculty = await Faculty.findById(req.params.id).select('-password');
    if (!faculty) {
        return res.status(404).json({ error: 'Faculty not found' });
    }
    res.json(faculty);
}));

// ============================================
// GROUPS
// ============================================

/**
 * POST /api/groups
 * Create a new group (Student only)
 */
router.post('/groups', auth, checkRole(['student']), catchAsync(async (req, res) => {
    const { group_name, project_id } = req.body;

    if (!group_name) {
        return res.status(400).json({ error: 'Group name is required' });
    }

    // Try MySQL first
    if (req.app.locals.db) {
        try {
            const [results] = await req.app.locals.db.query(
                'INSERT INTO `Groups` (group_name, project_id) VALUES (?, ?)',
                [group_name, project_id]
            );
            return res.json({ message: 'Group created successfully', id: results.insertId });
        } catch (err) {
            console.error('MySQL error:', err.message);
        }
    }

    // Fallback to MongoDB
    if (!isMongoConnected()) {
        return res.status(503).json({ error: 'No database connection available' });
    }

    const group = new Group({ group_name, project_id });
    const saved = await group.save();
    res.status(201).json(saved);
}));

/**
 * GET /api/groups
 * List all groups
 */
router.get('/groups', auth, catchAsync(async (req, res) => {
    // Try MySQL first
    if (req.app.locals.db) {
        try {
            const [results] = await req.app.locals.db.query(
                'SELECT g.*, p.title as project_title FROM `Groups` g LEFT JOIN Projects p ON g.project_id = p.project_id'
            );
            return res.json(results);
        } catch (err) {
            console.error('MySQL error:', err.message);
        }
    }

    // Fallback to MongoDB
    if (!isMongoConnected()) {
        return res.status(503).json({ error: 'No database connection available' });
    }

    const groups = await Group.find().populate('project_id', 'title').lean();
    res.json(groups);
}));

// ============================================
// GROUP MEMBERS
// ============================================

/**
 * POST /api/groups/:groupId/members
 * Add a member to a group
 */
router.post('/groups/:groupId/members', auth, checkRole(['student']), catchAsync(async (req, res) => {
    const { name, email, department, division, year } = req.body;
    const group_id = req.params.groupId;

    if (!name) {
        return res.status(400).json({ error: 'Member name is required' });
    }

    // Try MySQL first
    if (req.app.locals.db) {
        try {
            const [results] = await req.app.locals.db.query(
                'INSERT INTO GroupMembers (group_id, name, email, department, division, year) VALUES (?, ?, ?, ?, ?, ?)',
                [group_id, name, email, department, division, year]
            );
            return res.json({ message: 'Member added successfully', id: results.insertId });
        } catch (err) {
            console.error('MySQL error:', err.message);
        }
    }

    // Fallback to MongoDB
    if (!isMongoConnected()) {
        return res.status(503).json({ error: 'No database connection available' });
    }

    const member = new GroupMember({ group_id, name, email, department, division, year });
    const saved = await member.save();
    res.status(201).json(saved);
}));

/**
 * GET /api/groups/:groupId/members
 * Get members of a group
 */
router.get('/groups/:groupId/members', auth, catchAsync(async (req, res) => {
    const group_id = req.params.groupId;

    // Try MongoDB
    if (isMongoConnected()) {
        const members = await GroupMember.find({ group_id }).lean();
        return res.json(members);
    }

    // Try MySQL
    if (req.app.locals.db) {
        const [results] = await req.app.locals.db.query(
            'SELECT * FROM GroupMembers WHERE group_id = ?',
            [group_id]
        );
        return res.json(results);
    }

    return res.status(503).json({ error: 'No database connection available' });
}));

// ============================================
// SUBMISSIONS
// ============================================

/**
 * POST /api/submissions
 * Create a submission (Student only)
 */
router.post('/submissions', auth, checkRole(['student']), upload.array('files', 5), catchAsync(async (req, res) => {
    const body = req.body || {};
    const files = (req.files || []).map(f => ({
        filename: f.filename,
        originalname: f.originalname,
        mimetype: f.mimetype,
        size: f.size,
        url: `/uploads/${f.filename}`
    }));

    const submission = new Submission({
        student_prn: body.student_prn || null,
        student_name: body.student_name || null,
        project_id: body.project_id || null,
        to_faculty_id: body.to_faculty_id || null,
        message: body.message || null,
        files
    });

    const saved = await submission.save();

    // Mirror to MySQL if available
    if (req.app.locals.db) {
        try {
            await req.app.locals.db.query(
                'INSERT INTO Submissions (student_prn, student_name, project_id, to_faculty_id, message) VALUES (?, ?, ?, ?, ?)',
                [submission.student_prn, submission.student_name, submission.project_id, submission.to_faculty_id, submission.message]
            );
        } catch (err) {
            console.warn('Failed to mirror submission to MySQL:', err.message);
        }
    }

    res.status(201).json({ submission_id: saved._id, submission: saved });
}));

/**
 * GET /api/submissions
 * List submissions with optional filters
 */
router.get('/submissions', auth, checkRole(['student', 'faculty']), catchAsync(async (req, res) => {
    const { project_id, to_faculty_id, q, page, limit } = req.query;
    const pagination = getPagination(page, limit);

    const filter = {};
    if (project_id) filter.project_id = project_id;
    if (to_faculty_id) filter.to_faculty_id = to_faculty_id;
    if (q) {
        filter.$or = [
            { message: { $regex: q, $options: 'i' } },
            { student_name: { $regex: q, $options: 'i' } }
        ];
    }

    const rows = await Submission.find(filter)
        .sort({ createdAt: -1 })
        .skip(pagination.skip)
        .limit(pagination.limit)
        .lean();

    const total = await Submission.countDocuments(filter);

    res.json({ rows, total, page: pagination.page, limit: pagination.limit });
}));

/**
 * POST /api/submissions/:id/reply
 * Add a reply to a submission
 */
router.post('/submissions/:id/reply', auth, catchAsync(async (req, res) => {
    const { from, message } = req.body;

    if (!message) {
        return res.status(400).json({ error: 'Reply message is required' });
    }

    const updated = await Submission.findByIdAndUpdate(
        req.params.id,
        { $push: { replies: { from: from || req.user.email, message } } },
        { new: true }
    ).lean();

    if (!updated) {
        return res.status(404).json({ error: 'Submission not found' });
    }

    res.json(updated);
}));

// ============================================
// HEALTH CHECK
// ============================================

/**
 * GET /api/health
 * Health check endpoint
 */
router.get('/health', (req, res) => {
    res.json({
        ok: true,
        mongodb: isMongoConnected(),
        mysql: !!req.app.locals.db,
        timestamp: new Date().toISOString()
    });
});

module.exports = router;
