/**
 * Insights Routes
 * Provides aggregated statistics and analytics for public projects
 */

const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');

const { catchAsync } = require('../middleware/errorHandler');
const Project = require('../models/Project');
const { getPublicProjectFilter } = require('../utils/helpers');

/**
 * Helper to map aggregation results to { label, count }
 */
function mapAgg(docs, labelTransform = (x) => x) {
    return docs.map(d => ({
        label: labelTransform(d._id),
        count: d.count
    }));
}

/**
 * GET /api/insights/data
 * Get comprehensive insights dashboard data
 */
router.get('/data', catchAsync(async (req, res) => {
    const filter = getPublicProjectFilter();
    const db = mongoose.connection.db;

    // Try to get cached insights first
    try {
        const insightsDoc = await db.collection('insights').findOne({});
        if (insightsDoc && insightsDoc.data) {
            // Check if cache is still valid (1 hour)
            const cacheAge = Date.now() - new Date(insightsDoc.generatedAt).getTime();
            if (cacheAge < 3600000) {
                return res.json(insightsDoc.data);
            }
        }
    } catch (e) {
        // Continue to generate fresh insights
    }

    // Generate fresh insights
    const projects = await Project.find(filter).lean();

    // Status distribution
    const statusDistribution = projects.reduce((acc, project) => {
        const status = project.status || 'Unknown';
        acc[status] = (acc[status] || 0) + 1;
        return acc;
    }, {});

    // Department distribution
    const departmentDistribution = projects.reduce((acc, project) => {
        const dept = project.department || 'Unspecified';
        acc[dept] = (acc[dept] || 0) + 1;
        return acc;
    }, {});

    // Domain distribution
    const domainDistribution = projects.reduce((acc, project) => {
        const domain = project.domain || 'Unspecified';
        acc[domain] = (acc[domain] || 0) + 1;
        return acc;
    }, {});

    // Monthly submissions
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlySubmissions = {};
    months.forEach((month, index) => {
        monthlySubmissions[month] = projects.filter(p => {
            if (!p.createdAt) return false;
            return new Date(p.createdAt).getMonth() === index;
        }).length;
    });

    // Yearly distribution
    const yearlyDistribution = projects.reduce((acc, project) => {
        const projectYear = project.year || new Date(project.createdAt).getFullYear();
        acc[projectYear] = (acc[projectYear] || 0) + 1;
        return acc;
    }, {});

    const insights = {
        totalProjects: projects.length,
        statusDistribution,
        departmentDistribution,
        domainDistribution,
        monthlySubmissions,
        yearlyDistribution,
        patentedProjects: projects.filter(p => 
            p.status === 'Patented' || p.status === 'patented'
        ).length,
        publishedProjects: projects.filter(p => 
            p.status === 'Published' || p.status === 'published' || p.status === 'public'
        ).length,
        generatedAt: new Date().toISOString()
    };

    // Cache the insights
    try {
        await db.collection('insights').replaceOne(
            {},
            { generatedAt: new Date(), data: insights },
            { upsert: true }
        );
    } catch (e) {
        console.warn('Failed to cache insights:', e.message);
    }

    res.json(insights);
}));

/**
 * GET /api/insights/public-projects
 * Get public projects for the insights view
 */
router.get('/public-projects', catchAsync(async (req, res) => {
    const projects = await Project.find(getPublicProjectFilter())
        .populate('student_id', 'name prn department')
        .populate('faculty_id', 'name email department')
        .populate('assignedFaculty', 'name email department')
        .sort({ createdAt: -1 })
        .lean();

    // Normalize faculty data
    const enhancedProjects = projects.map(project => {
        if (!project.assignedFaculty && project.faculty_id) {
            project.assignedFaculty = project.faculty_id;
        }
        return project;
    });

    res.json(enhancedProjects);
}));

/**
 * GET /api/insights/domain
 * Aggregate projects by domain
 */
router.get('/domain', catchAsync(async (req, res) => {
    const rows = await Project.aggregate([
        { $match: getPublicProjectFilter() },
        { $project: { domain: { $ifNull: ['$domain', 'Unspecified'] } } },
        { $group: { _id: '$domain', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
    ]);
    res.json(mapAgg(rows));
}));

/**
 * GET /api/insights/year
 * Aggregate projects by year
 */
router.get('/year', catchAsync(async (req, res) => {
    const rows = await Project.aggregate([
        { $match: getPublicProjectFilter() },
        {
            $project: {
                y: {
                    $ifNull: [
                        '$year',
                        { $year: { $ifNull: ['$createdAt', new Date()] } }
                    ]
                }
            }
        },
        { $group: { _id: '$y', count: { $sum: 1 } } },
        { $sort: { _id: 1 } }
    ]);
    res.json(mapAgg(rows, (x) => String(x)));
}));

/**
 * GET /api/insights/category
 * Aggregate projects by category/subject
 */
router.get('/category', catchAsync(async (req, res) => {
    const rows = await Project.aggregate([
        { $match: getPublicProjectFilter() },
        {
            $project: {
                cat: { $ifNull: ['$category', { $ifNull: ['$subject', 'Uncategorized'] }] }
            }
        },
        { $group: { _id: '$cat', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
    ]);
    res.json(mapAgg(rows));
}));

/**
 * GET /api/insights/department
 * Aggregate projects by department
 */
router.get('/department', catchAsync(async (req, res) => {
    const rows = await Project.aggregate([
        { $match: getPublicProjectFilter() },
        { $project: { department: { $ifNull: ['$department', 'Unspecified'] } } },
        { $group: { _id: '$department', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
    ]);
    res.json(mapAgg(rows));
}));

module.exports = router;
