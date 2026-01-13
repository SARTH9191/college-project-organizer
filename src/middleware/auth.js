/**
 * Authentication Middleware
 * Handles JWT authentication and role-based access control
 */

const jwt = require('jsonwebtoken');

// Get JWT secret from environment, with a fallback for development only
const getJwtSecret = () => {
    const secret = process.env.JWT_SECRET;
    if (!secret && process.env.NODE_ENV === 'production') {
        throw new Error('JWT_SECRET must be set in production environment');
    }
    return secret || 'dev-secret-change-in-production';
};

/**
 * Create a JWT token for a user
 * @param {Object} user - User object with id, role/type, and optional email
 * @returns {string} JWT token
 */
const createToken = (user) => {
    const role = user.role || user.type;
    const payload = {
        id: user.id,
        role,
        type: role, // Keep type for backward compatibility
        ...(user.prn && { prn: user.prn }),
        ...(user.faculty_id && { faculty_id: user.faculty_id }),
        ...(user.email && { email: user.email })
    };
    return jwt.sign(payload, getJwtSecret(), { expiresIn: '24h' });
};

/**
 * Authentication middleware
 * Verifies JWT token and attaches user to request
 */
const auth = async (req, res, next) => {
    try {
        const header = req.header('Authorization') || req.headers.authorization || '';
        const token = header.startsWith('Bearer ') ? header.slice(7) : null;
        
        if (!token) {
            return res.status(401).json({ error: 'Authentication required' });
        }
        
        const decoded = jwt.verify(token, getJwtSecret());
        
        // Normalize both role and type fields for backward compatibility
        if (decoded.role && !decoded.type) decoded.type = decoded.role;
        if (decoded.type && !decoded.role) decoded.role = decoded.type;
        
        req.user = decoded;
        next();
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ error: 'Token expired, please login again' });
        }
        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({ error: 'Invalid token' });
        }
        res.status(401).json({ error: 'Authentication failed' });
    }
};

/**
 * Role-based access control middleware
 * @param {string[]} allowedRoles - Array of allowed roles
 */
const checkRole = (allowedRoles) => {
    return (req, res, next) => {
        const role = req.user && (req.user.role || req.user.type);
        
        if (!role) {
            return res.status(401).json({ error: 'Authentication required' });
        }
        
        if (!allowedRoles.includes(role)) {
            return res.status(403).json({ 
                error: 'Access denied',
                message: `This resource requires one of the following roles: ${allowedRoles.join(', ')}`
            });
        }
        next();
    };
};

/**
 * Student-only middleware
 */
const requireStudent = (req, res, next) => {
    const role = req.user && (req.user.role || req.user.type);
    if (role !== 'student') {
        return res.status(403).json({ error: 'Student access only' });
    }
    next();
};

/**
 * Faculty-only middleware
 */
const requireFaculty = (req, res, next) => {
    const role = req.user && (req.user.role || req.user.type);
    if (role !== 'faculty') {
        return res.status(403).json({ error: 'Faculty access only' });
    }
    next();
};

/**
 * Admin-only middleware
 */
const requireAdmin = (req, res, next) => {
    const role = req.user && (req.user.role || req.user.type);
    if (role !== 'admin') {
        return res.status(403).json({ error: 'Admin access only' });
    }
    next();
};

/**
 * Optional auth - doesn't fail if no token, but attaches user if present
 */
const optionalAuth = async (req, res, next) => {
    try {
        const header = req.header('Authorization') || req.headers.authorization || '';
        const token = header.startsWith('Bearer ') ? header.slice(7) : null;
        
        if (token) {
            const decoded = jwt.verify(token, getJwtSecret());
            if (decoded.role && !decoded.type) decoded.type = decoded.role;
            if (decoded.type && !decoded.role) decoded.role = decoded.type;
            req.user = decoded;
        }
        next();
    } catch (error) {
        // Token invalid but we continue without user
        next();
    }
};

module.exports = {
    createToken,
    auth,
    checkRole,
    requireStudent,
    requireFaculty,
    requireAdmin,
    optionalAuth,
    getJwtSecret
};
