/**
 * Mirror Utility
 * Syncs data between MongoDB and MySQL databases
 */

class MirrorUtility {
    constructor(mysqlConnection) {
        this.mysql = mysqlConnection;
    }

    /**
     * Mirror faculty document to MySQL
     * @param {Object} facultyDoc - Faculty document from MongoDB
     * @returns {Promise<boolean>}
     */
    async mirrorFacultyToMySQL(facultyDoc) {
        if (!this.mysql) {
            console.log('⚠️ MySQL not available, skipping faculty mirror');
            return false;
        }

        try {
            // Check if faculty already exists in MySQL
            const [existing] = await this.mysql.query(
                'SELECT faculty_id FROM Faculty WHERE email = ?',
                [facultyDoc.email]
            );

            if (existing.length > 0) {
                console.log(`📋 Faculty ${facultyDoc.name} already exists in MySQL`);
                return true;
            }

            // Insert new faculty into MySQL
            await this.mysql.query(
                `INSERT INTO Faculty (name, email, password, department, phone, created_at) 
                 VALUES (?, ?, ?, ?, ?, ?)`,
                [
                    facultyDoc.name,
                    facultyDoc.email,
                    facultyDoc.password,
                    facultyDoc.department,
                    facultyDoc.phone || '0000000000',
                    facultyDoc.createdAt || new Date()
                ]
            );

            console.log(`✅ Mirrored faculty to MySQL: ${facultyDoc.name} (${facultyDoc.email})`);
            return true;

        } catch (error) {
            console.error(`❌ Failed to mirror faculty ${facultyDoc.name} to MySQL:`, error.message);
            return false;
        }
    }

    /**
     * Mirror project document to MySQL
     * @param {Object} projectDoc - Project document from MongoDB
     * @returns {Promise<boolean>}
     */
    async mirrorProjectToMySQL(projectDoc) {
        if (!this.mysql) {
            console.log('⚠️ MySQL not available, skipping project mirror');
            return false;
        }

        try {
            // Get MySQL student ID from MongoDB student_id
            const Student = require('../models/Student');
            const mongoStudent = await Student.findById(projectDoc.student_id).select('email').lean();

            if (!mongoStudent) {
                console.error(`❌ Student ${projectDoc.student_id} not found in MongoDB for project mirror`);
                return false;
            }

            const [studentRows] = await this.mysql.query(
                'SELECT student_id FROM Students WHERE email = ?',
                [mongoStudent.email]
            );

            if (studentRows.length === 0) {
                console.error(`❌ Student ${mongoStudent.email} not found in MySQL for project mirror`);
                return false;
            }

            const studentId = studentRows[0].student_id;

            // Get MySQL faculty ID (if assigned)
            let facultyId = null;
            if (projectDoc.assignedFaculty) {
                const Faculty = require('../models/Faculty');
                const mongoFaculty = await Faculty.findById(projectDoc.assignedFaculty).select('email').lean();

                if (mongoFaculty) {
                    const [facultyRows] = await this.mysql.query(
                        'SELECT faculty_id FROM Faculty WHERE email = ?',
                        [mongoFaculty.email]
                    );
                    if (facultyRows.length > 0) {
                        facultyId = facultyRows[0].faculty_id;
                    }
                }
            }

            // Check if project already exists in MySQL
            const [existing] = await this.mysql.query(
                `SELECT p.project_id FROM Projects p 
                 WHERE p.title = ? AND p.student_id = ?`,
                [projectDoc.title, studentId]
            );

            if (existing.length > 0) {
                console.log(`📋 Project "${projectDoc.title}" already exists in MySQL`);
                return true;
            }

            // Insert new project into MySQL
            await this.mysql.query(
                `INSERT INTO Projects (title, description, subject, semester, year, student_id, faculty_id, 
                                     status, github_link, domain, student_year, department, 
                                     division, group_no, problem_statement, created_at) 
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    projectDoc.title,
                    projectDoc.description,
                    projectDoc.subject || '',
                    projectDoc.semester || 1,
                    projectDoc.year || new Date().getFullYear(),
                    studentId,
                    facultyId,
                    projectDoc.status || 'Draft',
                    projectDoc.github_link || null,
                    projectDoc.domain || null,
                    projectDoc.student_year || null,
                    projectDoc.department || null,
                    projectDoc.division || null,
                    projectDoc.group_no || null,
                    projectDoc.problem_statement || null,
                    projectDoc.createdAt || new Date()
                ]
            );

            console.log(`✅ Mirrored project to MySQL: "${projectDoc.title}" (Student: ${mongoStudent.email})`);
            return true;

        } catch (error) {
            console.error(`❌ Failed to mirror project "${projectDoc.title}" to MySQL:`, error.message);
            return false;
        }
    }

    /**
     * Update project in MySQL
     * @param {Object} projectDoc - Project document from MongoDB
     * @returns {Promise<boolean>}
     */
    async updateProjectInMySQL(projectDoc) {
        if (!this.mysql) {
            console.log('⚠️ MySQL not available, skipping project update');
            return false;
        }

        try {
            // Get MySQL student ID
            const Student = require('../models/Student');
            const mongoStudent = await Student.findById(projectDoc.student_id).select('email').lean();

            if (!mongoStudent) {
                console.error(`❌ Student ${projectDoc.student_id} not found in MongoDB for project update`);
                return false;
            }

            const [studentRows] = await this.mysql.query(
                'SELECT student_id FROM Students WHERE email = ?',
                [mongoStudent.email]
            );

            if (studentRows.length === 0) {
                console.error(`❌ Student ${mongoStudent.email} not found in MySQL for project update`);
                return false;
            }

            const studentId = studentRows[0].student_id;

            // Get MySQL faculty ID (if assigned)
            let facultyId = null;
            if (projectDoc.assignedFaculty) {
                const Faculty = require('../models/Faculty');
                const mongoFaculty = await Faculty.findById(projectDoc.assignedFaculty).select('email').lean();

                if (mongoFaculty) {
                    const [facultyRows] = await this.mysql.query(
                        'SELECT faculty_id FROM Faculty WHERE email = ?',
                        [mongoFaculty.email]
                    );
                    if (facultyRows.length > 0) {
                        facultyId = facultyRows[0].faculty_id;
                    }
                }
            }

            // Update existing project in MySQL
            const [result] = await this.mysql.query(
                `UPDATE Projects SET title = ?, description = ?, subject = ?, semester = ?, year = ?, 
                                   faculty_id = ?, status = ?, github_link = ?, domain = ?, 
                                   student_year = ?, department = ?, division = ?, group_no = ?, 
                                   problem_statement = ?, updated_at = ?
                 WHERE student_id = ? AND title = ?`,
                [
                    projectDoc.title,
                    projectDoc.description,
                    projectDoc.subject || '',
                    projectDoc.semester || 1,
                    projectDoc.year || new Date().getFullYear(),
                    facultyId,
                    projectDoc.status || 'Draft',
                    projectDoc.github_link || null,
                    projectDoc.domain || null,
                    projectDoc.student_year || null,
                    projectDoc.department || null,
                    projectDoc.division || null,
                    projectDoc.group_no || null,
                    projectDoc.problem_statement || null,
                    new Date(),
                    studentId,
                    projectDoc.title
                ]
            );

            if (result.affectedRows > 0) {
                console.log(`✅ Updated project in MySQL: "${projectDoc.title}"`);
                return true;
            } else {
                console.log(`⚠️ No project found to update in MySQL: "${projectDoc.title}"`);
                return false;
            }

        } catch (error) {
            console.error(`❌ Failed to update project "${projectDoc.title}" in MySQL:`, error.message);
            return false;
        }
    }

    /**
     * Mirror student document to MySQL
     * @param {Object} studentDoc - Student document from MongoDB
     * @returns {Promise<boolean>}
     */
    async mirrorStudentToMySQL(studentDoc) {
        if (!this.mysql) {
            console.log('⚠️ MySQL not available, skipping student mirror');
            return false;
        }

        try {
            const [existing] = await this.mysql.query(
                'SELECT student_id FROM Students WHERE email = ? OR prn = ?',
                [studentDoc.email, studentDoc.prn]
            );

            if (existing.length > 0) {
                console.log(`📋 Student ${studentDoc.name} already exists in MySQL`);
                return true;
            }

            await this.mysql.query(
                `INSERT INTO Students (prn, name, email, password, department, year, division, phone, created_at) 
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    studentDoc.prn,
                    studentDoc.name,
                    studentDoc.email,
                    studentDoc.password,
                    studentDoc.department,
                    studentDoc.year,
                    studentDoc.division,
                    studentDoc.phone || '',
                    studentDoc.createdAt || new Date()
                ]
            );

            console.log(`✅ Mirrored student to MySQL: ${studentDoc.name} (${studentDoc.email})`);
            return true;

        } catch (error) {
            console.error(`❌ Failed to mirror student ${studentDoc.name} to MySQL:`, error.message);
            return false;
        }
    }
}

module.exports = MirrorUtility;
