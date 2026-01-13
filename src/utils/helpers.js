/**
 * Helper Utilities
 * Common utility functions used across the application
 */

const mongoose = require('mongoose');

/**
 * Check if a value is a valid MongoDB ObjectId (string or ObjectId instance)
 * @param {string|mongoose.Types.ObjectId} id - The value to validate
 * @returns {boolean}
 */
function isValidObjectId(id) {
    if (!id) return false;
    
    // If it's already an ObjectId instance, it's valid
    if (id instanceof mongoose.Types.ObjectId) {
        return true;
    }
    
    // Convert to string and validate
    const idStr = String(id);
    return mongoose.Types.ObjectId.isValid(idStr) && 
           (new mongoose.Types.ObjectId(idStr)).toString() === idStr;
}

/**
 * Convert to ObjectId if valid, otherwise return null
 * @param {string|mongoose.Types.ObjectId} id - The value to convert
 * @returns {mongoose.Types.ObjectId|null}
 */
function toObjectId(id) {
    if (!id) return null;
    
    try {
        // If it's already an ObjectId, return it directly
        if (id instanceof mongoose.Types.ObjectId) {
            return id;
        }
        
        // Convert string to ObjectId
        const idStr = String(id);
        if (mongoose.Types.ObjectId.isValid(idStr)) {
            return new mongoose.Types.ObjectId(idStr);
        }
        return null;
    } catch (e) {
        return null;
    }
}

/**
 * Build a filter object for public projects
 * @returns {Object} MongoDB query filter
 */
function getPublicProjectFilter() {
    return {
        $or: [
            { status: 'Published' },
            { status: 'Patented' },
            { status: 'public' },
            { status: 'patented' },
            { status: 'published' },
            { isPublic: true }
        ]
    };
}

/**
 * Normalize project data for consistent output
 * @param {Object} project - Project document
 * @returns {Object} Normalized project
 */
function normalizeProject(project) {
    const normalized = { ...project };
    
    // Ensure assignedFaculty is populated from legacy faculty_id
    if (!normalized.assignedFaculty && normalized.faculty_id) {
        normalized.assignedFaculty = normalized.faculty_id;
    }
    
    return normalized;
}

/**
 * Paginate query results
 * @param {number} page - Current page (1-indexed)
 * @param {number} limit - Items per page
 * @returns {Object} { skip, limit }
 */
function getPagination(page = 1, limit = 20) {
    const pageNum = Math.max(1, parseInt(page) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit) || 20));
    return {
        skip: (pageNum - 1) * limitNum,
        limit: limitNum,
        page: pageNum
    };
}

/**
 * Format error response
 * @param {Error} error - Error object
 * @returns {Object} Formatted error response
 */
function formatError(error) {
    return {
        error: error.message || 'An error occurred',
        ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
    };
}

/**
 * Safely get nested object property
 * @param {Object} obj - Object to query
 * @param {string} path - Dot-separated path
 * @param {*} defaultValue - Default value if path not found
 * @returns {*}
 */
function get(obj, path, defaultValue = undefined) {
    const keys = path.split('.');
    let result = obj;
    
    for (const key of keys) {
        if (result === null || result === undefined) {
            return defaultValue;
        }
        result = result[key];
    }
    
    return result === undefined ? defaultValue : result;
}

module.exports = {
    isValidObjectId,
    toObjectId,
    getPublicProjectFilter,
    normalizeProject,
    getPagination,
    formatError,
    get
};
