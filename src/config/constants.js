/**
 * Application Constants
 */

// User roles
const ROLES = {
    STUDENT: 'student',
    FACULTY: 'faculty',
    ADMIN: 'admin'
};

// Project statuses
const PROJECT_STATUS = {
    DRAFT: 'draft',
    SUBMITTED: 'submitted',
    NEEDS_CORRECTION: 'needs_correction',
    APPROVED: 'approved',
    PATENTED: 'patented',
    PUBLIC: 'public'
};

// Legacy project statuses (for backward compatibility)
const LEGACY_PROJECT_STATUS = {
    DRAFT: 'Draft',
    SUBMITTED: 'Submitted',
    UNDER_REVIEW: 'Under Review',
    APPROVED: 'Approved',
    REJECTED: 'Rejected',
    PATENTED: 'Patented'
};

// Departments
const DEPARTMENTS = [
    'Computer Science',
    'Information Technology',
    'Electronics',
    'Mechanical',
    'Civil',
    'Electrical',
    'Chemical',
    'Biotechnology',
    'Other'
];

// Academic years
const ACADEMIC_YEARS = ['FY', 'SY', 'TY', 'BTech'];

// Public project statuses (visible in public gallery)
const PUBLIC_STATUSES = [
    'Published',
    'Patented',
    'public',
    'patented',
    'published'
];

// Email regex patterns
const EMAIL_PATTERNS = {
    STUDENT: /^[a-zA-Z]+\.[a-zA-Z]+[0-9]{2,3}@vit\.edu$/,
    FACULTY: /@vit\.edu$/,
    VIT_DOMAIN: '@vit.edu'
};

// PRN format: 1XXYYYYY (8 digits)
const PRN_PATTERN = /^1[0-9]{2}[0-9]{5}$/;

// Token expiry
const TOKEN_EXPIRY = '24h';

// File upload limits
const UPLOAD_LIMITS = {
    MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
    MAX_FILES: 5
};

module.exports = {
    ROLES,
    PROJECT_STATUS,
    LEGACY_PROJECT_STATUS,
    DEPARTMENTS,
    ACADEMIC_YEARS,
    PUBLIC_STATUSES,
    EMAIL_PATTERNS,
    PRN_PATTERN,
    TOKEN_EXPIRY,
    UPLOAD_LIMITS
};
