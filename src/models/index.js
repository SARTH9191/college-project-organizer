/**
 * Models Index
 * Re-exports all models for easy importing
 */

const Student = require('./Student');
const Faculty = require('./Faculty');
const Project = require('./Project');
const Group = require('./Group');
const GroupMember = require('./GroupMember');
const Submission = require('./Submission');

module.exports = {
    Student,
    Faculty,
    Project,
    Group,
    GroupMember,
    Submission
};
