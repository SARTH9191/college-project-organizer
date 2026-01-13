/**
 * Input Validation Middleware
 */

const { AppError } = require('./errorHandler');

/**
 * Validate student registration data
 */
const validateStudentRegistration = (req, res, next) => {
    const { prn, name, email, password, year, division, phone, department } = req.body;
    const errors = [];

    if (!prn) errors.push('PRN is required');
    if (!name) errors.push('Name is required');
    if (!email) errors.push('Email is required');
    if (!password) errors.push('Password is required');
    if (!year) errors.push('Year is required');
    if (!division) errors.push('Division is required');
    if (!department) errors.push('Department is required');
    if (!phone) errors.push('Phone is required');

    // PRN format validation
    if (prn && !/^1[0-9]{2}[0-9]{5}$/.test(prn)) {
        errors.push('PRN must be 8 digits in format 1XXYYYYY');
    }

    // Email format validation
    if (email && !/^[a-zA-Z]+\.[a-zA-Z]+[0-9]{2,3}@vit\.edu$/.test(email)) {
        errors.push('Email must be in format: firstname.surname##@vit.edu');
    }

    // Password strength
    if (password && password.length < 8) {
        errors.push('Password must be at least 8 characters');
    }

    if (errors.length > 0) {
        return res.status(400).json({
            error: 'Validation failed',
            details: errors
        });
    }

    next();
};

/**
 * Validate faculty email format
 */
const validateFacultyEmail = (req, res, next) => {
    const { email } = req.body;
    
    if (email && !/@vit\.edu$/.test(email)) {
        return res.status(400).json({
            error: 'Email must be a @vit.edu address'
        });
    }
    
    next();
};

/**
 * Validate project creation data
 */
const validateProject = (req, res, next) => {
    const { title, description } = req.body;
    const errors = [];

    if (!title || title.trim().length === 0) {
        errors.push('Project title is required');
    }

    if (!description || description.trim().length === 0) {
        errors.push('Project description is required');
    }

    if (errors.length > 0) {
        return res.status(400).json({
            error: 'Validation failed',
            details: errors
        });
    }

    next();
};

/**
 * Validate MongoDB ObjectId
 */
const validateObjectId = (paramName = 'id') => {
    return (req, res, next) => {
        const id = req.params[paramName];
        
        if (!id || !/^[0-9a-fA-F]{24}$/.test(id)) {
            return res.status(400).json({
                error: `Invalid ${paramName} format`
            });
        }
        
        next();
    };
};

module.exports = {
    validateStudentRegistration,
    validateFacultyEmail,
    validateProject,
    validateObjectId
};
