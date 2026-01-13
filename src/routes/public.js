/**
 * Public Routes
 * Handles unauthenticated access to public projects and exports
 */

const express = require('express');
const router = express.Router();
const ExcelJS = require('exceljs');

const { catchAsync } = require('../middleware/errorHandler');
const Project = require('../models/Project');
const Student = require('../models/Student');
const Faculty = require('../models/Faculty');
const { getPublicProjectFilter, normalizeProject } = require('../utils/helpers');

/**
 * GET /api/public/projects
 * List public projects (visible to guests)
 */
router.get('/projects', catchAsync(async (req, res) => {
    const { year, semester, department, domain, page = 1, limit = 50 } = req.query;

    // Build filter
    const filter = getPublicProjectFilter();
    
    // Add optional filters
    if (year) filter.year = parseInt(year);
    if (semester) filter.semester = parseInt(semester);
    if (department) filter.department = department;
    if (domain) filter.domain = domain;

    const skip = (Math.max(1, parseInt(page)) - 1) * parseInt(limit);

    const publicProjects = await Project.find(filter)
        .select('_id title description subject semester year github_link youtube_link assignedFaculty faculty_id student_id createdAt status doi proofFiles domain department mysql_project_id')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .lean();

    if (publicProjects.length === 0) {
        return res.json([]);
    }

    // Enhance projects with student and faculty data
    const enhancedProjects = await Promise.all(publicProjects.map(async (project) => {
        // Get student data
        if (project.student_id) {
            try {
                const student = await Student.findById(project.student_id)
                    .select('name email prn department')
                    .lean();
                if (student) {
                    project.student_id = student;
                } else {
                    project.student_id = {
                        name: 'Student',
                        email: 'student@vit.edu',
                        prn: 'N/A',
                        department: project.department || 'Computer Science'
                    };
                }
            } catch (err) {
                project.student_id = {
                    name: 'Student',
                    email: 'student@vit.edu',
                    prn: 'N/A',
                    department: project.department || 'Computer Science'
                };
            }
        }

        // Get faculty data
        const facultyId = project.assignedFaculty || project.faculty_id;
        if (facultyId) {
            try {
                const faculty = await Faculty.findById(facultyId)
                    .select('name email department')
                    .lean();
                if (faculty) {
                    project.assignedFaculty = faculty;
                } else {
                    project.assignedFaculty = {
                        name: 'Faculty Guide',
                        email: 'faculty@vit.edu',
                        department: project.department || 'Computer Science'
                    };
                }
            } catch (err) {
                project.assignedFaculty = {
                    name: 'Faculty Guide',
                    email: 'faculty@vit.edu',
                    department: project.department || 'Computer Science'
                };
            }
        } else {
            project.assignedFaculty = {
                name: 'Not Assigned',
                email: '',
                department: ''
            };
        }

        return project;
    }));

    res.json(enhancedProjects);
}));

/**
 * GET /api/public/export
 * Export public projects to Excel with optional filters
 */
router.get('/export', catchAsync(async (req, res) => {
    const { year, semester, department, domain } = req.query;

    // Build filter
    const filter = getPublicProjectFilter();
    if (year) filter.year = parseInt(year);
    if (semester) filter.semester = parseInt(semester);
    if (department) filter.department = department;
    if (domain) filter.domain = domain;

    const projects = await Project.find(filter)
        .populate('assignedFaculty', 'name email')
        .populate('student_id', 'name prn')
        .sort({ createdAt: -1 })
        .lean();

    // Create workbook
    const wb = new ExcelJS.Workbook();
    wb.creator = 'College Project Organizer';
    wb.created = new Date();

    const ws = wb.addWorksheet('Public Projects');

    ws.columns = [
        { header: 'Title', key: 'title', width: 30 },
        { header: 'Description', key: 'description', width: 50 },
        { header: 'Student', key: 'student', width: 20 },
        { header: 'PRN', key: 'prn', width: 12 },
        { header: 'Year', key: 'year', width: 10 },
        { header: 'Semester', key: 'semester', width: 10 },
        { header: 'Domain', key: 'domain', width: 18 },
        { header: 'Subject', key: 'subject', width: 18 },
        { header: 'Department', key: 'department', width: 16 },
        { header: 'Faculty Guide', key: 'faculty', width: 24 },
        { header: 'Status', key: 'status', width: 12 },
        { header: 'GitHub', key: 'github_link', width: 30 },
        { header: 'DOI', key: 'doi', width: 35 },
        { header: 'Created At', key: 'createdAt', width: 22 }
    ];

    // Add data rows
    projects.forEach(p => {
        ws.addRow({
            title: p.title || '',
            description: p.description || '',
            student: p.student_id?.name || '',
            prn: p.student_id?.prn || '',
            year: p.year || '',
            semester: p.semester || '',
            domain: p.domain || '',
            subject: p.subject || '',
            department: p.department || '',
            faculty: p.assignedFaculty?.name || '',
            status: p.status || '',
            github_link: p.github_link || '',
            doi: p.doi || '',
            createdAt: p.createdAt ? new Date(p.createdAt).toISOString() : ''
        });
    });

    // Style header
    ws.getRow(1).font = { bold: true };
    ws.getRow(1).alignment = { vertical: 'middle', horizontal: 'center' };

    // Generate filename with filters
    const filenameParts = ['public-projects'];
    if (year) filenameParts.push(`year-${year}`);
    if (semester) filenameParts.push(`sem-${semester}`);
    if (department) filenameParts.push(`dept-${department}`);
    const filename = filenameParts.join('_') + '.xlsx';

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

    await wb.xlsx.write(res);
    res.end();
}));

/**
 * GET /api/public/stats
 * Get public statistics
 */
router.get('/stats', catchAsync(async (req, res) => {
    const filter = getPublicProjectFilter();

    const totalProjects = await Project.countDocuments(filter);
    const patentedCount = await Project.countDocuments({
        ...filter,
        $or: [{ status: 'patented' }, { status: 'Patented' }]
    });
    const publishedCount = await Project.countDocuments({
        ...filter,
        $or: [{ status: 'public' }, { status: 'Published' }, { status: 'published' }]
    });

    res.json({
        totalProjects,
        patentedProjects: patentedCount,
        publishedProjects: publishedCount
    });
}));

module.exports = router;
