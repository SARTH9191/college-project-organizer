const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// createToken: accept either `user.role` or legacy `user.type` and emit token with `role` (and keep `type` for compat)
const createToken = (user) => {
    const role = user.role || user.type;
    const payload = {
        id: user.id,
        role,
        type: role,
        ...(user.prn && { prn: user.prn }),
        ...(user.faculty_id && { faculty_id: user.faculty_id }),
        ...(user.email && { email: user.email })
    };
    return jwt.sign(payload, JWT_SECRET, { expiresIn: '24h' });
};

const auth = async (req, res, next) => {
    try {
        const header = req.header && req.header('Authorization') || req.headers && req.headers.authorization || '';
        const token = header && header.startsWith('Bearer ') ? header.slice(7) : null;
        if (!token) return res.status(401).json({ error: 'Please authenticate' });
        const decoded = jwt.verify(token, JWT_SECRET);

        // Normalize both fields for backward compat
        if (decoded && decoded.role && !decoded.type) decoded.type = decoded.role;
        if (decoded && decoded.type && !decoded.role) decoded.role = decoded.type;

        req.user = decoded;
        next();
    } catch (error) {
        res.status(401).json({ error: 'Please authenticate' });
    }
};

const checkRole = (allowedRoles) => {
    return (req, res, next) => {
        const role = (req.user && (req.user.role || req.user.type));
        if (!allowedRoles.includes(role)) {
            return res.status(403).json({ error: 'Access denied' });
        }
        next();
    };
};

// Middleware for student-only routes
const requireStudent = (req, res, next) => {
    const role = req.user && (req.user.role || req.user.type);
    if (role !== 'student') {
        return res.status(403).json({ error: 'Student access only' });
    }
    next();
};

// Middleware for faculty-only routes
const requireFaculty = (req, res, next) => {
    const role = req.user && (req.user.role || req.user.type);
    if (role !== 'faculty') {
        return res.status(403).json({ error: 'Faculty access only' });
    }
    next();
};

// Middleware for admin-only routes
const requireAdmin = (req, res, next) => {
    const role = req.user && (req.user.role || req.user.type);
    if (role !== 'admin') {
        return res.status(403).json({ error: 'Admin access only' });
    }
    next();
};

module.exports = {
    createToken,
    auth,
    checkRole,
    requireStudent,
    requireFaculty,
    requireAdmin
};