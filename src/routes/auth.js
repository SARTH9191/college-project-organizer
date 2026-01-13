/**
 * Authentication Routes
 * Handles student, faculty, and admin authentication
 */

const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');

const { createToken, auth, requireAdmin } = require('../middleware/auth');
const { validateStudentRegistration, validateFacultyEmail } = require('../middleware/validate');
const { catchAsync } = require('../middleware/errorHandler');
const Student = require('../models/Student');
const Faculty = require('../models/Faculty');
const MirrorUtility = require('../utils/mirrorUtility');

// ============================================
// STUDENT ROUTES
// ============================================

/**
 * POST /api/auth/student/login
 * Student login
 */
router.post('/student/login', catchAsync(async (req, res) => {
    const { email, password } = req.body;

    // Validate email format
    if (!/^[a-zA-Z]+\.[a-zA-Z]+[0-9]{2,3}@vit\.edu$/.test(email)) {
        return res.status(400).json({
            error: 'Please use your VIT email (firstname.surname##@vit.edu)'
        });
    }

    // Check MongoDB first
    let student = await Student.findOne({ email });

    // Fallback to MySQL if not found in MongoDB
    if (!student && req.app.locals.db) {
        const [rows] = await req.app.locals.db.query(
            'SELECT * FROM Students WHERE email = ?',
            [email]
        );
        if (rows.length > 0) {
            student = rows[0];
        }
    }

    if (!student) {
        return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Verify password
    const passwordMatch = await bcrypt.compare(password, student.password);
    if (!passwordMatch) {
        return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = createToken({
        id: String(student._id || student.id),
        type: 'student',
        email: student.email,
        prn: student.prn
    });

    res.json({
        token,
        user: {
            prn: student.prn,
            name: student.name,
            department: student.department
        }
    });
}));

/**
 * POST /api/auth/student/register
 * Student registration
 */
router.post('/student/register', validateStudentRegistration, catchAsync(async (req, res) => {
    const { prn, name, email, password, year, division, phone, department } = req.body;

    // Check database availability
    const mysqlAvailable = !!req.app.locals.db;
    const mongoAvailable = mongoose.connection.readyState === 1;

    if (!mysqlAvailable && !mongoAvailable) {
        return res.status(503).json({
            error: 'Service Unavailable',
            details: 'Database connection error. Please try again later.'
        });
    }

    // Check for existing student in MongoDB
    if (mongoAvailable) {
        const existingInMongo = await Student.findOne({ $or: [{ prn }, { email }] });
        if (existingInMongo) {
            return res.status(409).json({ error: 'Student with this PRN or email already exists' });
        }
    }

    // Check for existing student in MySQL
    if (mysqlAvailable) {
        const [existing] = await req.app.locals.db.query(
            'SELECT * FROM Students WHERE prn = ? OR email = ?',
            [prn, email]
        );
        if (existing && existing.length > 0) {
            return res.status(409).json({ error: 'Student with this PRN or email already exists' });
        }
    }

    let savedStudent = null;
    let mongoSaved = false;
    let mysqlSaved = false;

    // Hash password for MySQL (MongoDB model handles its own hashing)
    const hashedPassword = await bcrypt.hash(password, 10);

    // Save to MySQL first if available
    if (mysqlAvailable) {
        try {
            const [result] = await req.app.locals.db.query(
                'INSERT INTO Students (prn, name, email, password, year, division, phone, department) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
                [prn, name, email, hashedPassword, year, division, phone, department]
            );
            savedStudent = { id: result.insertId, prn, name, email, department };
            mysqlSaved = true;
        } catch (mysqlError) {
            console.error('MySQL save error:', mysqlError.message);
        }
    }

    // Save to MongoDB if available
    if (mongoAvailable) {
        try {
            const student = new Student({
                prn,
                name,
                email,
                password, // Model will hash this
                year,
                division,
                department,
                phone
            });
            const mongoStudent = await student.save();
            savedStudent = mongoStudent;
            mongoSaved = true;
        } catch (mongoError) {
            console.error('MongoDB save error:', mongoError.message);
            if (!mysqlSaved) {
                throw mongoError;
            }
        }
    }

    if (!mysqlSaved && !mongoSaved) {
        return res.status(500).json({
            error: 'Registration failed',
            details: 'Unable to save student to any database'
        });
    }

    const token = createToken({
        id: String(savedStudent._id || savedStudent.id),
        type: 'student',
        email: savedStudent.email,
        prn: savedStudent.prn
    });

    res.status(201).json({
        message: 'Registration successful',
        token,
        user: {
            prn: savedStudent.prn,
            name: savedStudent.name,
            department: savedStudent.department
        }
    });
}));

// ============================================
// FACULTY ROUTES
// ============================================

/**
 * POST /api/auth/faculty/login
 * Faculty login
 */
router.post('/faculty/login', catchAsync(async (req, res) => {
    const { email, password } = req.body;

    if (!/@vit\.edu$/.test(email)) {
        return res.status(400).json({ error: 'Please use your VIT email address (@vit.edu)' });
    }

    // Check MongoDB first
    let faculty = await Faculty.findOne({ email });

    // Fallback to MySQL
    if (!faculty && req.app.locals.db) {
        const [rows] = await req.app.locals.db.query(
            'SELECT * FROM Faculty WHERE email = ?',
            [email]
        );
        if (rows.length > 0) {
            faculty = rows[0];
        }
    }

    if (!faculty) {
        return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Check if account is disabled
    if (faculty.isActive === false) {
        return res.status(403).json({ error: 'Account disabled. Contact administrator.' });
    }

    // Verify password
    const passwordOk = await bcrypt.compare(password, faculty.password);
    if (!passwordOk) {
        return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = createToken({
        id: String(faculty._id || faculty.id),
        type: 'faculty',
        email: faculty.email,
        faculty_id: faculty.faculty_id
    });

    res.json({
        token,
        user: {
            faculty_id: faculty.faculty_id,
            name: faculty.name,
            department: faculty.department
        }
    });
}));

/**
 * POST /api/auth/faculty/register
 * Faculty self-registration is disabled
 */
router.post('/faculty/register', (req, res) => {
    return res.status(403).json({
        error: 'Faculty self-registration is disabled. Please contact an administrator.'
    });
});

// ============================================
// ADMIN ROUTES
// ============================================

/**
 * POST /api/auth/admin/login
 * Admin login
 */
router.post('/admin/login', catchAsync(async (req, res) => {
    const { email, password } = req.body;

    if (!email.endsWith('@vit.edu')) {
        return res.status(400).json({ error: 'Please use your VIT email address (@vit.edu)' });
    }

    // Admin credentials check
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@vit.edu';
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminPassword) {
        console.error('ADMIN_PASSWORD not set in environment variables');
        return res.status(500).json({ error: 'Server configuration error' });
    }

    if (email === adminEmail && password === adminPassword) {
        const token = createToken({
            id: 'admin',
            type: 'admin',
            email: email
        });
        return res.json({ token, user: { email, role: 'admin' } });
    }

    res.status(401).json({ error: 'Invalid credentials' });
}));

/**
 * GET /api/auth/profile
 * Get current user profile
 */
router.get('/profile', auth, catchAsync(async (req, res) => {
    let user = null;

    if (req.user.type === 'student') {
        user = await Student.findById(req.user.id).select('-password');
        if (!user && req.app.locals.db) {
            const [rows] = await req.app.locals.db.query(
                'SELECT student_id as id, prn, name, email, department, year, division, phone FROM Students WHERE id = ?',
                [req.user.id]
            );
            if (rows.length > 0) user = rows[0];
        }
    } else if (req.user.type === 'faculty') {
        user = await Faculty.findById(req.user.id).select('-password');
        if (!user && req.app.locals.db) {
            const [rows] = await req.app.locals.db.query(
                'SELECT faculty_id, name, email, department, phone FROM Faculty WHERE id = ?',
                [req.user.id]
            );
            if (rows.length > 0) user = rows[0];
        }
    } else if (req.user.type === 'admin') {
        user = { email: req.user.email, role: 'admin' };
    }

    if (!user) {
        return res.status(404).json({ error: 'User not found' });
    }

    res.json(user);
}));

// ============================================
// ADMIN FACULTY MANAGEMENT
// ============================================

/**
 * POST /api/auth/admin/faculty
 * Create a new faculty account (Admin only)
 */
router.post('/admin/faculty', auth, requireAdmin, validateFacultyEmail, catchAsync(async (req, res) => {
    const { faculty_id, name, email, department, phone, tempPassword } = req.body;

    if (!faculty_id || !name || !email || !department) {
        return res.status(400).json({
            error: 'Missing required fields: faculty_id, name, email, department'
        });
    }

    // Check for duplicates
    const duplicate = await Faculty.findOne({ $or: [{ email }, { faculty_id }] });
    if (duplicate) {
        return res.status(409).json({ error: 'Faculty with this email or faculty_id already exists' });
    }

    const passwordPlain = tempPassword && String(tempPassword).length >= 8
        ? String(tempPassword)
        : 'ChangeMe123!';

    // Create in MongoDB (pre-save hook hashes password)
    const faculty = new Faculty({
        faculty_id,
        name,
        email,
        department,
        phone: phone || '',
        password: passwordPlain,
        isActive: true,
        isAutoRegistered: false
    });
    await faculty.save();

    // Mirror to MySQL if available
    if (req.app.locals.db) {
        const mirror = new MirrorUtility(req.app.locals.db);
        await mirror.mirrorFacultyToMySQL(faculty);
    }

    res.status(201).json({
        faculty: {
            id: faculty._id,
            faculty_id,
            name,
            email,
            department,
            phone,
            isActive: faculty.isActive
        },
        tempPassword: passwordPlain === 'ChangeMe123!' ? passwordPlain : undefined
    });
}));

/**
 * PUT /api/auth/admin/faculty/:id/status
 * Enable/disable faculty account (Admin only)
 */
router.put('/admin/faculty/:id/status', auth, requireAdmin, catchAsync(async (req, res) => {
    const { id } = req.params;
    const { isActive } = req.body;

    if (!id || id === 'undefined') {
        return res.status(400).json({ error: 'Faculty id is required' });
    }

    if (typeof isActive !== 'boolean') {
        return res.status(400).json({ error: 'isActive boolean required' });
    }

    const faculty = await Faculty.findByIdAndUpdate(id, { isActive }, { new: true });
    if (!faculty) {
        return res.status(404).json({ error: 'Faculty not found' });
    }

    // Mirror to MySQL
    if (req.app.locals.db) {
        try {
            await req.app.locals.db.query(
                'UPDATE Faculty SET is_active = ? WHERE email = ?',
                [isActive ? 1 : 0, faculty.email]
            );
        } catch (e) {
            console.warn('MySQL mirror failed:', e.message);
        }
    }

    res.json({ id: faculty._id, isActive: faculty.isActive });
}));

/**
 * DELETE /api/auth/admin/faculty/:id
 * Delete faculty account (Admin only)
 */
router.delete('/admin/faculty/:id', auth, requireAdmin, catchAsync(async (req, res) => {
    const faculty = await Faculty.findByIdAndDelete(req.params.id);
    if (!faculty) {
        return res.status(404).json({ error: 'Faculty not found' });
    }

    // Mirror to MySQL
    if (req.app.locals.db) {
        try {
            await req.app.locals.db.query('DELETE FROM Faculty WHERE email = ?', [faculty.email]);
        } catch (e) {
            console.warn('MySQL mirror failed:', e.message);
        }
    }

    res.json({ ok: true, message: 'Faculty deleted successfully' });
}));

/**
 * GET /api/auth/admin/faculty
 * List all faculty (Admin only)
 */
router.get('/admin/faculty', auth, requireAdmin, catchAsync(async (req, res) => {
    const faculty = await Faculty.find().select('-password').sort({ createdAt: -1 });
    res.json(faculty);
}));

module.exports = router;
