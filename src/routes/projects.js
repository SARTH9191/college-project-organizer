/**
 * Project Routes
 * Handles all project-related operations
 */

const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const { auth, checkRole } = require('../middleware/auth');
const { validateProject, validateObjectId } = require('../middleware/validate');
const { catchAsync } = require('../middleware/errorHandler');
const Student = require('../models/Student');
const Faculty = require('../models/Faculty');
const Project = require('../models/Project');
const MirrorUtility = require('../utils/mirrorUtility');
const { toObjectId, normalizeProject } = require('../utils/helpers');

// ============================================
// FILE UPLOAD CONFIGURATION
// ============================================

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

// Standard file upload storage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadsDir);
    },
    filename: (req, file, cb) => {
        const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
        const ext = path.extname(file.originalname);
        cb(null, `${unique}${ext}`);
    }
});

const upload = multer({
    storage,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
    fileFilter: (req, file, cb) => {
        // Allow common file types
        const allowedTypes = /jpeg|jpg|png|gif|pdf|doc|docx|ppt|pptx|xls|xlsx|zip|rar/;
        const ext = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        if (ext) {
            cb(null, true);
        } else {
            cb(new Error('Invalid file type'));
        }
    }
});

// Proof file storage (organized by project ID)
const proofStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        const id = req.params.id;
        const dir = path.join(uploadsDir, 'proofs', String(id));
        fs.mkdirSync(dir, { recursive: true });
        cb(null, dir);
    },
    filename: (req, file, cb) => {
        const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
        const ext = path.extname(file.originalname);
        cb(null, `${unique}${ext}`);
    }
});

const proofUpload = multer({ storage: proofStorage });

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Resolve the logged-in student's MongoDB ObjectId
 */
async function resolveStudentId(req) {
    const user = req.user || {};
    
    // First try the ID from token if it's a valid ObjectId
    if (user.id && mongoose.isValidObjectId(String(user.id))) {
        // Verify the student exists in MongoDB
        const existingById = await Student.findById(user.id).select('_id');
        if (existingById) return existingById._id;
    }
    
    // Try to find by PRN (most reliable identifier)
    if (user.prn) {
        const existingByPrn = await Student.findOne({ prn: user.prn }).select('_id');
        if (existingByPrn) return existingByPrn._id;
    }
    
    // Try to find by email
    if (user.email) {
        // Try MongoDB first
        const existing = await Student.findOne({ email: user.email }).select('_id');
        if (existing) return existing._id;
        
        // Try to mirror from MySQL if available
        if (req.app && req.app.locals && req.app.locals.db) {
            try {
                const [rows] = await req.app.locals.db.query(
                    'SELECT * FROM Students WHERE email = ?',
                    [user.email]
                );
                if (rows && rows.length) {
                    const r = rows[0];
                    // Check if student already exists by PRN
                    const existingByPrn = await Student.findOne({ prn: String(r.prn) });
                    if (existingByPrn) return existingByPrn._id;
                    
                    const doc = new Student({
                        prn: String(r.prn || Date.now().toString().substr(-8)),
                        name: r.name || 'Student',
                        email: r.email,
                        password: r.password,
                        department: r.department || 'Other',
                        year: r.year || 'FY',
                        division: r.division || 'A',
                        phone: r.phone || ''
                    });
                    const saved = await doc.save();
                    return saved._id;
                }
            } catch (e) {
                console.error('Error mirroring student from MySQL:', e.message);
            }
        }
    }
    
    return null;
}

// ============================================
// STUDENT ROUTES
// ============================================

/**
 * POST /api/projects
 * Create new project (Student only)
 */
router.post('/', auth, checkRole(['student']), upload.array('files', 5), catchAsync(async (req, res) => {
    const studentId = await resolveStudentId(req);
    const validStudentId = toObjectId(studentId);
    
    if (!validStudentId) {
        return res.status(401).json({ error: 'Student record not found for current user' });
    }

    const body = req.body || {};
    const files = (req.files || []).map(f => ({
        filename: f.filename,
        originalname: f.originalname,
        mimetype: f.mimetype,
        size: f.size,
        url: `/uploads/${f.filename}`
    }));

    // Resolve faculty assignment by email if provided
    let assignedFaculty = null;
    if (body.faculty_email) {
        try {
            const fac = await Faculty.findOne({
                email: String(body.faculty_email).trim().toLowerCase(),
                isActive: { $ne: false }
            });
            if (fac) assignedFaculty = fac._id;
        } catch (e) {
            // Continue without assignment
        }
    } else if (body.assignedFaculty) {
        assignedFaculty = toObjectId(body.assignedFaculty);
    }

    const project = new Project({
        title: body.title,
        description: body.description,
        semester: body.semester || null,
        year: body.year || null,
        subject: body.subject,
        student_id: validStudentId,
        assignedFaculty,
        domain: body.domain || null,
        student_year: body.student_year || null,
        department: body.department || null,
        division: body.division || null,
        group_no: body.group_no || null,
        problem_statement: body.problem_statement || null,
        github_link: body.github_link || null,
        youtube_link: body.youtube_link || null,
        status: 'draft',
        files
    });

    await project.save();

    // Mirror to MySQL if available
    if (req.app.locals.db) {
        const mirror = new MirrorUtility(req.app.locals.db);
        await mirror.mirrorProjectToMySQL(project);
    }

    res.status(201).json(project);
}));

/**
 * GET /api/projects/my
 * Get my projects (Student only)
 */
router.get('/my', auth, checkRole(['student']), catchAsync(async (req, res) => {
    const studentId = await resolveStudentId(req);
    if (!studentId) return res.json([]);

    const validStudentId = toObjectId(studentId);
    if (!validStudentId) return res.json([]);

    let projects = await Project.find({ student_id: validStudentId })
        .sort({ createdAt: -1 })
        .populate('assignedFaculty', 'name email')
        .populate('faculty_id', 'name email')
        .lean();

    // Normalize legacy faculty_id to assignedFaculty
    projects = projects.map(normalizeProject);
    res.json(projects);
}));

/**
 * PUT /api/projects/:id
 * Update a project (Student only)
 */
router.put('/:id', auth, checkRole(['student']), catchAsync(async (req, res) => {
    const updates = req.body || {};
    const studentId = await resolveStudentId(req);
    const validStudentId = toObjectId(studentId);
    
    if (!validStudentId) {
        return res.status(404).json({ error: 'Invalid student ID' });
    }

    const project = await Project.findOne({ _id: req.params.id, student_id: validStudentId });
    if (!project) {
        return res.status(404).json({ error: 'Project not found' });
    }

    // Disallow edits after patented
    if (['patented', 'Patented'].includes(String(project.status))) {
        return res.status(403).json({ error: 'Editing is not allowed after patenting' });
    }

    const editableFields = [
        'title', 'description', 'semester', 'year', 'subject', 'domain',
        'student_year', 'department', 'division', 'group_no', 'problem_statement',
        'github_link', 'youtube_link'
    ];

    for (const key of editableFields) {
        if (Object.prototype.hasOwnProperty.call(updates, key)) {
            project[key] = updates[key];
        }
    }

    // If already approved/public and student edits, mark for re-approval
    if (['approved', 'public', 'Approved'].includes(String(project.status))) {
        project.status = 'submitted';
        project.needsReapproval = true;
        project.changeNotification = true;
    }

    if (mongoose.isValidObjectId(req.user.id)) {
        project.lastEditedBy = req.user.id;
    }

    await project.save();

    // Mirror updates to MySQL
    if (req.app.locals.db) {
        const mirror = new MirrorUtility(req.app.locals.db);
        await mirror.updateProjectInMySQL(project);
    }

    res.json(project);
}));

/**
 * POST /api/projects/:id/files
 * Upload additional files (Student only)
 */
router.post('/:id/files', auth, checkRole(['student']), upload.array('files', 5), catchAsync(async (req, res) => {
    const studentId = await resolveStudentId(req);
    const validStudentId = toObjectId(studentId);
    
    if (!validStudentId) {
        return res.status(404).json({ error: 'Invalid student ID' });
    }

    const project = await Project.findOne({ _id: req.params.id, student_id: validStudentId });
    if (!project) {
        return res.status(404).json({ error: 'Project not found' });
    }

    const files = (req.files || []).map(f => ({
        filename: f.filename,
        originalname: f.originalname,
        mimetype: f.mimetype,
        size: f.size,
        url: `/uploads/${f.filename}`
    }));

    project.files.push(...files);
    project.changeNotification = true;
    await project.save();

    res.json(project);
}));

/**
 * POST /api/projects/:id/submit
 * Submit project to faculty (Student only)
 */
router.post('/:id/submit', auth, checkRole(['student']), catchAsync(async (req, res) => {
    const { faculty_id, assignedFaculty, faculty_email } = req.body || {};
    
    const studentId = await resolveStudentId(req);
    if (!studentId) {
        return res.status(401).json({ error: 'Student record not found for current user' });
    }

    let project = await Project.findById(req.params.id);
    if (!project) {
        return res.status(404).json({ error: 'Project not found' });
    }

    // Verify ownership
    const ownerId = project.student_id._id ? project.student_id._id : project.student_id;
    if (String(ownerId) !== String(studentId)) {
        return res.status(403).json({ error: 'Unauthorized to submit this project' });
    }

    // Only allow submission from draft or needs_correction
    const allowed = ['draft', 'needs_correction', 'Draft'];
    if (!allowed.includes(String(project.status))) {
        return res.status(400).json({ error: 'Project cannot be submitted from the current status' });
    }

    // Determine faculty assignment
    let assign = null;
    if (faculty_email) {
        const fac = await Faculty.findOne({
            email: String(faculty_email).trim().toLowerCase(),
            isActive: { $ne: false }
        });
        if (!fac) {
            return res.status(404).json({ error: 'Faculty email not found or inactive' });
        }
        assign = fac._id;
    } else if (assignedFaculty || faculty_id) {
        assign = assignedFaculty || faculty_id;
    } else if (project.assignedFaculty) {
        assign = project.assignedFaculty;
    } else if (project.faculty_id) {
        assign = project.faculty_id;
    }

    if (!assign) {
        return res.status(400).json({ error: 'No faculty assigned. Provide a valid faculty email.' });
    }

    project.assignedFaculty = assign;
    project.status = 'submitted';
    project.submitted_at = new Date();
    project.needsReapproval = false;
    await project.save();

    // Return with populated faculty info
    project = await Project.findById(project._id)
        .populate('assignedFaculty', 'name email')
        .populate('faculty_id', 'name email');

    res.json(normalizeProject(project.toObject()));
}));

// ============================================
// FACULTY ROUTES
// ============================================

/**
 * GET /api/projects/assigned
 * Get projects assigned to faculty (Faculty only)
 */
router.get('/assigned', auth, checkRole(['faculty']), catchAsync(async (req, res) => {
    const projects = await Project.find({
        $or: [
            { assignedFaculty: req.user.id },
            { faculty_id: req.user.id }
        ]
    })
        .sort({ createdAt: -1 })
        .populate('student_id', 'name email prn')
        .lean();

    // Reset change notifications when faculty views the list
    await Project.updateMany(
        { _id: { $in: projects.map(p => p._id) } },
        { $set: { changeNotification: false } }
    );

    res.json(projects.map(normalizeProject));
}));

/**
 * PUT /api/projects/:id/decision
 * Review project (Faculty only)
 */
router.put('/:id/decision', auth, checkRole(['faculty']), catchAsync(async (req, res) => {
    const { decision, feedback, doi } = req.body;

    const project = await Project.findOne({
        _id: req.params.id,
        $or: [
            { assignedFaculty: req.user.id },
            { faculty_id: req.user.id }
        ]
    });

    if (!project) {
        return res.status(404).json({ error: 'Project not found or unauthorized' });
    }

    const validDecisions = ['approve', 'needs_correction', 'patented', 'public'];
    if (!validDecisions.includes(String(decision))) {
        return res.status(400).json({ error: 'Invalid decision' });
    }

    switch (decision) {
        case 'approve':
            project.status = 'approved';
            project.needsReapproval = false;
            project.changeNotification = false;
            break;

        case 'needs_correction':
            project.status = 'needs_correction';
            project.needsReapproval = true;
            break;

        case 'patented':
            if (!project.proofFiles || project.proofFiles.length === 0) {
                return res.status(400).json({ error: 'Proof file required before marking patented' });
            }
            project.status = 'patented';
            project.patented_at = new Date();
            project.publishedAt = new Date();
            break;

        case 'public':
            const doiLink = (doi || '').trim();
            if (!doiLink) {
                return res.status(400).json({ error: 'DOI link is required to publish' });
            }
            try {
                new URL(doiLink);
            } catch {
                return res.status(400).json({ error: 'Invalid DOI URL' });
            }
            project.status = 'public';
            project.doi = doiLink;
            if (!project.publishedAt) project.publishedAt = new Date();
            break;
    }

    project.feedback = feedback || project.feedback;
    project.reviewed_at = new Date();
    project.reviewer_id = req.user.id;
    await project.save();

    res.json(project);
}));

/**
 * POST /api/projects/:id/proofs
 * Upload proof files (Faculty only)
 */
router.post('/:id/proofs', auth, checkRole(['faculty']), proofUpload.array('proofs', 5), catchAsync(async (req, res) => {
    const project = await Project.findOne({
        _id: req.params.id,
        $or: [
            { assignedFaculty: req.user.id },
            { faculty_id: req.user.id }
        ]
    });

    if (!project) {
        return res.status(404).json({ error: 'Project not found or unauthorized' });
    }

    const proofs = (req.files || []).map(f => ({
        filename: f.filename,
        mimetype: f.mimetype,
        url: `/uploads/proofs/${project._id}/${f.filename}`,
        uploadedBy: req.user.id
    }));

    if (proofs.length === 0) {
        return res.status(400).json({ error: 'No proof files uploaded' });
    }

    project.proofFiles.push(...proofs);
    await project.save();

    res.json(project);
}));

// ============================================
// ADMIN ROUTES
// ============================================

/**
 * GET /api/projects/all
 * Get all projects (Admin only)
 */
router.get('/all', auth, checkRole(['admin']), catchAsync(async (req, res) => {
    const projects = await Project.find()
        .populate('student_id', 'name email prn')
        .populate('assignedFaculty', 'name email')
        .sort({ createdAt: -1 })
        .lean();

    res.json(projects.map(normalizeProject));
}));

/**
 * PUT /api/projects/:id/patent
 * Mark project as patented (Admin only)
 */
router.put('/:id/patent', auth, checkRole(['admin']), catchAsync(async (req, res) => {
    const { patent_number, patent_date } = req.body;

    const project = await Project.findByIdAndUpdate(
        req.params.id,
        {
            status: 'patented',
            patent_details: { patent_number, patent_date },
            patented_at: Date.now()
        },
        { new: true }
    );

    if (!project) {
        return res.status(404).json({ error: 'Project not found' });
    }

    res.json(project);
}));

// ============================================
// COMMON ROUTES
// ============================================

/**
 * GET /api/projects/:id
 * Get project details (All authenticated users)
 */
router.get('/:id', auth, catchAsync(async (req, res) => {
    const project = await Project.findById(req.params.id)
        .populate('student_id', 'name email prn')
        .populate('assignedFaculty', 'name email')
        .populate('faculty_id', 'name email');

    if (!project) {
        return res.status(404).json({ error: 'Project not found' });
    }

    // Check permissions for students
    if (req.user.type === 'student') {
        const owner = project.student_id._id ? project.student_id._id : project.student_id;
        const studentId = await resolveStudentId(req);
        if (String(owner) !== String(studentId)) {
            return res.status(403).json({ error: 'Unauthorized' });
        }
    }

    res.json(normalizeProject(project.toObject()));
}));

module.exports = router;
