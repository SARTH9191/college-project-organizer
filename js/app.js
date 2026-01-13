// Utility functions for API calls
const API = {
    // Student operations
    addStudent: async (student) => {
        const response = await fetch('/api/students', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(student)
        });
        return await response.json();
    },
    
    getStudents: async () => {
        const response = await fetch('/api/students');
        return await response.json();
    },
    
    // Faculty operations
    getFaculty: async () => {
        const response = await fetch('/api/faculty');
        return await response.json();
    },
    
    // Project operations
    addProject: async (project) => {
        // support FormData (files) or JSON body, and always attach JWT if present
        const token = localStorage.getItem('token');
        const headers = {};
        if (!(project instanceof FormData)) headers['Content-Type'] = 'application/json';
        if (token) headers['Authorization'] = 'Bearer ' + token;
        const opts = project instanceof FormData
            ? { method: 'POST', headers, body: project }
            : { method: 'POST', headers, body: JSON.stringify(project) };

        const response = await fetch('/api/projects', opts);
        const ct = response.headers.get('content-type') || '';
        const text = await response.text();

        // If server didn't return JSON, surface a clearer error instead of letting JSON.parse choke on HTML
        if (!ct.includes('application/json')) {
            const snippet = text ? text.slice(0, 1000) : '';
            throw new Error('Server returned non-JSON response when creating project: ' + snippet);
        }

        try {
            return JSON.parse(text);
        } catch (err) {
            throw new Error('Invalid JSON from server when creating project: ' + err.message + '\nResponse: ' + (text ? text.slice(0, 1000) : ''));
        }
    },
    
    getProjects: async (status = null) => {
        // Deprecated in favor of role-specific endpoints and public API; kept for legacy callers
        const url = status ? `/api/projects?status=${status}` : '/api/projects';
        const response = await fetch(url);
        return await response.json();
    },
    getPublicProjects: async () => {
        const response = await fetch('/api/public/projects');
        return await response.json();
    },
    
    getProject: async (id) => {
        const token = localStorage.getItem('token');
        const headers = token ? { Authorization: 'Bearer ' + token } : {};
        const response = await fetch(`/api/projects/${id}`, { headers });
        return await response.json();
    },
    
    updateProjectStatus: async (id, status) => {
        const token = localStorage.getItem('token');
        const headers = { 'Content-Type': 'application/json' };
        if (token) headers['Authorization'] = 'Bearer ' + token;
        const response = await fetch(`/api/projects/${id}/status`, {
            method: 'PUT',
            headers,
            body: JSON.stringify({ status })
        });
        return await response.json();
    },
    
    // Group operations
    createGroup: async (group) => {
        const token = localStorage.getItem('token');
        const headers = { 'Content-Type': 'application/json' };
        if (token) headers['Authorization'] = 'Bearer ' + token;
        const response = await fetch('/api/groups', {
            method: 'POST',
            headers,
            body: JSON.stringify(group)
        });
        return await response.json();
    },
    
    getGroups: async () => {
        const response = await fetch('/api/groups');
        return await response.json();
    },
    
    // Group Member operations
    addGroupMember: async (groupMember) => {
        const token = localStorage.getItem('token');
        const headers = { 'Content-Type': 'application/json' };
        if (token) headers['Authorization'] = 'Bearer ' + token;
        const response = await fetch('/api/group-members', {
            method: 'POST',
            headers,
            body: JSON.stringify(groupMember)
        });
        return await response.json();
    }
    ,
    // Submissions
    getSubmissions: async (filters = {}) => {
        const qs = new URLSearchParams(filters).toString();
        const url = '/api/submissions' + (qs ? `?${qs}` : '');
        const token = localStorage.getItem('token');
        const headers = token ? { Authorization: 'Bearer ' + token } : {};
        const response = await fetch(url, { headers });
        return await response.json();
    }
    ,
    postSubmissionReply: async (id, reply) => {
        const token = localStorage.getItem('token');
        const headers = { 'Content-Type': 'application/json' };
        if (token) headers['Authorization'] = 'Bearer ' + token;
        const response = await fetch(`/api/submissions/${id}/reply`, {
            method: 'POST',
            headers,
            body: JSON.stringify(reply)
        });
        return await response.json();
    }
    ,
    postSubmissionReply: async (id, reply) => {
        const token = localStorage.getItem('token');
        const headers = { 'Content-Type': 'application/json' };
        if (token) headers['Authorization'] = 'Bearer ' + token;
        const response = await fetch(`/api/submissions/${id}/reply`, {
            method: 'POST',
            headers,
            body: JSON.stringify(reply)
        });
        return await response.json();
    }
};

// Initialize data on page load
document.addEventListener('DOMContentLoaded', function() {
    // Check if we're on a view page and load data accordingly
    if (document.getElementById('projects-table')) {
        loadProjects();
    }
    
    if (document.getElementById('faculty-table')) {
        loadFaculty();
    }
    
    if (document.getElementById('review-projects-table')) {
        loadReviewProjects();
    }
    
    if (document.getElementById('approved-projects-table')) {
        loadApprovedProjects();
    }
    
    if (document.getElementById('public-projects-table')) {
        loadPublicProjects();
    }

    if (document.getElementById('submissions-table')) {
        loadSubmissions();
    }
    
    // Update stats on home page
    updateStats();
    
    // Load faculty dropdown if exists
    if (document.getElementById('faculty_id')) {
        loadFacultyDropdown();
    }
});

// Load projects into the table
async function loadProjects() {
    try {
        const projects = await API.getProjects();
        const table = document.getElementById('projects-table');

        if (table) {
            const tbody = table.querySelector('tbody') || table;
            // Clear tbody
            tbody.innerHTML = '';

            console.log(`loadProjects: received ${projects.length} projects`);

            // Add project rows into tbody
            projects.forEach(project => {
                const row = document.createElement('tr');

                const cells = [
                    project.title,
                    project.description,
                    project.semester,
                    project.year,
                    project.subject,
                    project.status,
                    project.faculty_name || 'Not assigned'
                ];

                cells.forEach(text => {
                    const td = document.createElement('td');
                    td.textContent = text;
                    row.appendChild(td);
                });

                const actionCell = document.createElement('td');
                if (project.status === 'Draft') {
                    const submitBtn = document.createElement('button');
                    submitBtn.textContent = 'Submit';
                    submitBtn.className = 'btn btn-sm btn-primary';
                    submitBtn.onclick = () => submitProject(project.project_id);
                    actionCell.appendChild(submitBtn);
                }
                row.appendChild(actionCell);
                // attach project id for lookup/highlight
                if (project.project_id) row.dataset.projectId = project.project_id;
                tbody.appendChild(row);
            });

            // If a new project id is provided in URL, highlight it
            try {
                const params = new URLSearchParams(window.location.search);
                const newId = params.get('new');
                if (newId) {
                    const newRow = (table.querySelector('tbody') || table).querySelector(`tr[data-project-id="${newId}"]`);
                    if (newRow) {
                        newRow.style.background = '#fffae6';
                        newRow.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        console.log(`Highlighted new project id=${newId}`);
                    } else {
                        console.log(`New project id=${newId} not found in loaded projects`);
                    }
                }
            } catch (e) {
                // ignore URL parsing errors
            }
        }
    } catch (error) {
        console.error('Error loading projects:', error);
    }
}

// Load faculty into the table
async function loadFaculty() {
    try {
        const faculty = await API.getFaculty();
        const table = document.getElementById('faculty-table');
        
        if (table) {
            // Clear existing rows (except header)
            while (table.rows.length > 1) {
                table.deleteRow(1);
            }
            
            // Add faculty rows
            faculty.forEach(faculty => {
                const row = table.insertRow();
                row.insertCell(0).textContent = faculty.name;
                row.insertCell(1).textContent = faculty.department;
                row.insertCell(2).textContent = faculty.email;
                row.insertCell(3).textContent = faculty.phone;
            });
        }
    } catch (error) {
        console.error('Error loading faculty:', error);
        alert('Failed to load faculty. Please check if the server is running.');
    }
}

// Load faculty dropdown
async function loadFacultyDropdown() {
    try {
        const faculty = await API.getFaculty();
        const dropdown = document.getElementById('faculty_id');
        
        if (dropdown) {
            // Clear existing options
            dropdown.innerHTML = '<option value="">Select Faculty Guide</option>';
            
            // Add faculty options
            faculty.forEach(faculty => {
                const option = document.createElement('option');
                option.value = faculty.faculty_id;
                option.textContent = `${faculty.name} (${faculty.department})`;
                dropdown.appendChild(option);
            });
        }
    } catch (error) {
        console.error('Error loading faculty dropdown:', error);
    }
}

// Load projects for faculty review
async function loadReviewProjects() {
    try {
        const projects = await API.getProjects('Under Review');
        const table = document.getElementById('review-projects-table');
        
        if (table) {
            // Clear existing rows (except header)
            while (table.rows.length > 1) {
                table.deleteRow(1);
            }
            
            // Add project rows
            projects.forEach(project => {
                const row = table.insertRow();
                row.insertCell(0).textContent = project.title;
                row.insertCell(1).textContent = project.description;
                row.insertCell(2).textContent = project.subject;
                row.insertCell(3).textContent = project.semester;
                row.insertCell(4).textContent = project.year;
                
                // Add action buttons
                const actionCell = row.insertCell(5);
                
                const approveBtn = document.createElement('button');
                approveBtn.textContent = 'Approve';
                approveBtn.className = 'btn btn-sm btn-success';
                approveBtn.onclick = () => updateProjectStatus(project.project_id, 'Approved');
                actionCell.appendChild(approveBtn);
                
                const rejectBtn = document.createElement('button');
                rejectBtn.textContent = 'Reject';
                rejectBtn.className = 'btn btn-sm btn-danger';
                rejectBtn.onclick = () => updateProjectStatus(project.project_id, 'Rejected');
                actionCell.appendChild(rejectBtn);
            });
        }
    } catch (error) {
        console.error('Error loading review projects:', error);
    }
}

// Load approved projects
async function loadApprovedProjects() {
    try {
        const projects = await API.getProjects('Approved');
        const table = document.getElementById('approved-projects-table');
        
        if (table) {
            // Clear existing rows (except header)
            while (table.rows.length > 1) {
                table.deleteRow(1);
            }
            
            // Add project rows
            projects.forEach(project => {
                const row = table.insertRow();
                row.insertCell(0).textContent = project.title;
                row.insertCell(1).textContent = project.description;
                row.insertCell(2).textContent = project.subject;
                row.insertCell(3).textContent = project.semester;
                row.insertCell(4).textContent = project.year;
                
                // Add action button to patent
                const actionCell = row.insertCell(5);
                
                const patentBtn = document.createElement('button');
                patentBtn.textContent = 'Mark as Patented';
                patentBtn.className = 'btn btn-sm btn-info';
                patentBtn.onclick = () => updateProjectStatus(project.project_id, 'Patented');
                actionCell.appendChild(patentBtn);
            });
        }
    } catch (error) {
        console.error('Error loading approved projects:', error);
    }
}

// Load public projects
async function loadPublicProjects() {
    try {
        // New public endpoint returns status=public projects
        const projects = await API.getPublicProjects();
        const table = document.getElementById('public-projects-table');
        
        if (table) {
            // Clear existing rows (except header)
            while (table.rows.length > 1) {
                table.deleteRow(1);
            }
            
            // Add project rows
            projects.forEach(project => {
                const row = table.insertRow();
                row.insertCell(0).textContent = project.title;
                row.insertCell(1).textContent = project.description;
                row.insertCell(2).textContent = project.subject;
                row.insertCell(3).textContent = project.semester;
                row.insertCell(4).textContent = project.year;
                // assigned faculty if present
                const fn = (project.assignedFaculty && project.assignedFaculty.name) ? project.assignedFaculty.name : '—';
                row.insertCell(5).textContent = fn;
                
                // Add GitHub link if available
                const linkCell = row.insertCell(6);
                if (project.github_link) {
                    const link = document.createElement('a');
                    link.href = project.github_link;
                    link.textContent = 'View on GitHub';
                    link.target = '_blank';
                    linkCell.appendChild(link);
                } else {
                    linkCell.textContent = 'No link available';
                }

                // DOI column (only if published with DOI)
                const doiCell = row.insertCell(7);
                if (project.doi) {
                    const doiLink = document.createElement('a');
                    doiLink.href = project.doi;
                    doiLink.textContent = 'View DOI';
                    doiLink.target = '_blank';
                    doiCell.appendChild(doiLink);
                } else {
                    doiCell.textContent = '—';
                }

                // Patent proof column (only if patented and proofs are available)
                const proofCell = row.insertCell(8);
                if (project.status === 'patented' && project.proofFiles && project.proofFiles.length) {
                    // Show first certificate link; if more, indicate count
                    const first = project.proofFiles[0];
                    const a = document.createElement('a');
                    a.href = first.url || (`/uploads/proofs/${project._id || ''}/${first.filename}`);
                    a.textContent = 'Certificate';
                    a.target = '_blank';
                    proofCell.appendChild(a);
                    const extra = project.proofFiles.length - 1;
                    if (extra > 0) {
                        const span = document.createElement('span');
                        span.textContent = ` (+${extra} more)`;
                        span.style.marginLeft = '6px';
                        proofCell.appendChild(span);
                    }
                } else {
                    proofCell.textContent = '—';
                }
            });
        }
    } catch (error) {
        console.error('Error loading public projects:', error);
    }
}

// Update stats on home page
async function updateStats() {
    try {
        // Simplified: only show public count using new endpoint; other counts deprecated
        const publicRows = await API.getPublicProjects();
        if (document.getElementById('draft-count')) {
            document.getElementById('draft-count').textContent = '—';
        }
        if (document.getElementById('review-count')) {
            document.getElementById('review-count').textContent = '—';
        }
        if (document.getElementById('approved-count')) {
            document.getElementById('approved-count').textContent = '—';
        }
        if (document.getElementById('patented-count')) {
            document.getElementById('patented-count').textContent = publicRows.length;
        }
    } catch (error) {
        console.error('Error updating stats:', error);
    }
}

// Handle project form submission
async function handleProjectSubmit(event) {
    event.preventDefault();

    const project = {
        title: document.getElementById('title').value,
        description: document.getElementById('description').value,
        semester: parseInt(document.getElementById('semester').value),
        year: parseInt(document.getElementById('year').value),
        subject: document.getElementById('subject').value,
        faculty_id: parseInt(document.getElementById('faculty_id').value) || null,
        github_link: document.getElementById('github_link').value,
        domain: document.getElementById('domain').value,

        student_year: document.getElementById('student_year').value,
        department: document.getElementById('department').value,
        division: document.getElementById('division').value
    };

    // include newly added fields if present
    const groupNoEl = document.getElementById('group_no');
    if (groupNoEl) project.group_no = groupNoEl.value ? parseInt(groupNoEl.value) : null;
    const problemEl = document.getElementById('problem_statement');
    if (problemEl) project.problem_statement = problemEl.value || null;

    try {
        // Build FormData to include files if present
        const formEl = document.getElementById('project-form');
        const formData = new FormData();
        // append simple fields
        Object.keys(project).forEach(key => {
            if (project[key] !== undefined && project[key] !== null) formData.append(key, project[key]);
        });

        // append files from input with id 'project_files' if present
        const fileInput = document.getElementById('project_files');
        if (fileInput && fileInput.files && fileInput.files.length) {
            for (let i = 0; i < fileInput.files.length; i++) {
                formData.append('files', fileInput.files[i]);
            }
        }

        const result = await API.addProject(formData);
        console.log('addProject response:', result);
        // support several possible response shapes
        let projectId = result && (result.id || result.insertId || result.project_id || result.insertedId);

        // If we didn't get an id, try to detect from a returned project object
        if (!projectId && result && typeof result === 'object') {
            // sometimes server might return the created row under 'project'
            if (result.project && result.project.project_id) projectId = result.project.project_id;
        }

        // If still no id, try to fetch by matching a title (fallback)
        if (!projectId) {
            console.warn('No project id returned from addProject; attempting to find by title');
            const all = await API.getProjects();
            const found = all.find(p => p.title === project.title && p.year == project.year && p.semester == project.semester);
            if (found) projectId = found.project_id;
        }

        if (!projectId) {
            console.error('Could not determine created project id from server response', result);
            alert('Project created but we could not confirm its id. Check server logs.');
            // still try to redirect to projects list
            window.location.href = 'my_projects.html';
            return;
        }

        // Verify persistence by fetching the created project
        try {
            const fetched = await API.getProject(projectId);
            console.log('Fetched created project:', fetched);
        } catch (fetchErr) {
            console.error('Failed to fetch created project by id:', projectId, fetchErr);
            alert('Project may not have been saved correctly on the server. See console for details.');
            window.location.href = 'my_projects.html';
            return;
        }

        // Create a default group
        const group = await API.createGroup({ group_name: `${project.title} Group`, project_id: projectId });
        console.log('createGroup response:', group);
        const groupId = group.id || group.insertId || group.id;

        // Add members
        const rows = document.querySelectorAll('#group-members-body tr');
        for (let row of rows) {
            const member = {
                group_id: groupId,
                name: row.querySelector('[name="member_name"]').value,
                email: row.querySelector('[name="member_email"]').value,
                department: row.querySelector('[name="member_department"]').value,
                division: row.querySelector('[name="member_division"]').value,
                year: row.querySelector('[name="member_year"]').value
            };
            await API.addGroupMember(member);
        }

    alert('Project & Members created successfully!');
    // Redirect to My Projects and include new project id so we can highlight it on the list
    window.location.href = `my_projects.html?new=${projectId}`;
    } catch (error) {
        console.error('Error adding project:', error);
        alert('Failed to create project.');
    }
}

// Submit project for review
async function submitProject(projectId) {
    try {
        const result = await API.updateProjectStatus(projectId, 'Under Review');
        alert('Project submitted for faculty review!');
        loadProjects(); // Reload the table
    } catch (error) {
        console.error('Error submitting project:', error);
        alert('Failed to submit project. Please try again.');
    }
}

// Update project status
async function updateProjectStatus(projectId, status) {
    try {
        const result = await API.updateProjectStatus(projectId, status);
        alert(`Project status updated to ${status}!`);
        
        // Reload the appropriate table based on current page
        if (document.getElementById('review-projects-table')) {
            loadReviewProjects();
        }
        if (document.getElementById('approved-projects-table')) {
            loadApprovedProjects();
        }
    } catch (error) {
        console.error('Error updating project status:', error);
        alert('Failed to update project status. Please try again.');
    }
}

// Handle student form submission
async function handleStudentSubmit(event) {
    event.preventDefault();

    // Validate PRN format
    const prn = document.getElementById('prn').value;
    if (!/^1[0-9]{2}[0-9]{5}$/.test(prn)) {
        alert('PRN must be 8 digits in format 1XXYYYYY (e.g., 12325001)');
        return;
    }

    const student = {
        prn: prn,
        name: document.getElementById('name').value,
        department: document.getElementById('department').value,
        year: parseInt(document.getElementById('year').value),
        division: document.getElementById('division').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value
    };

    try {
        const result = await API.addStudent(student);
        alert('Student added successfully!');
        window.location.href = 'view_students.html';
    } catch (error) {
        console.error('Error adding student:', error);
        alert('Failed to add student. Please try again.');
    }
}

// Load submissions into a table (if present)
async function loadSubmissions() {
    try {
        const qs = new URLSearchParams(window.location.search);
        const projectId = qs.get('project_id');
        const facultyId = qs.get('faculty_id');
        const filters = {};
        if (projectId) filters.project_id = projectId;
        if (facultyId) filters.to_faculty_id = facultyId;

        const submissions = await API.getSubmissions(filters);
        const table = document.getElementById('submissions-table');
        if (!table) return;

        // Clear existing rows (except header)
        while (table.rows.length > 1) table.deleteRow(1);

        submissions.forEach(s => {
            const row = table.insertRow();
            row.insertCell(0).textContent = s.student_roll || s.student_roll;
            row.insertCell(1).textContent = s.student_name || s.student_name;
            row.insertCell(2).textContent = s.message || '';
            const filesCell = row.insertCell(3);
            if (s.files && s.files.length) {
                s.files.forEach(f => {
                    const a = document.createElement('a');
                    a.href = f.url || (`/uploads/${f.filename}`);
                    a.textContent = f.originalname || f.filename;
                    a.target = '_blank';
                    filesCell.appendChild(a);
                    filesCell.appendChild(document.createElement('br'));
                });
            } else {
                filesCell.textContent = '—';
            }
            row.insertCell(4).textContent = new Date(s.createdAt || s.created_at || Date.now()).toLocaleString();
        });
    } catch (err) {
        console.error('Failed to load submissions:', err);
    }
}

// Handle project form submission (used by students/add_project.html)
async function handleProjectSubmit(event) {
    event.preventDefault();
    try {
        const form = document.getElementById('project-form');

        // Build FormData so files and normal fields are sent correctly
        const fd = new FormData();

        const get = id => document.getElementById(id) ? document.getElementById(id).value : null;
        fd.append('title', get('title') || '');
        fd.append('domain', get('domain') || '');
        fd.append('subject', get('subject') || '');
        fd.append('description', get('description') || '');
        fd.append('problem_statement', get('problem_statement') || '');
        fd.append('semester', get('semester') || '');
        fd.append('year', get('year') || '');
        fd.append('student_year', get('student_year') || '');
        fd.append('department', get('department') || '');
    fd.append('division', get('division') || '');
    const femail = get('faculty_email');
    if (femail) fd.append('faculty_email', femail);
        fd.append('github_link', get('github_link') || '');
        const groupNo = get('group_no'); if (groupNo) fd.append('group_no', groupNo);

        // files input
        const filesInput = document.getElementById('project_files');
        if (filesInput && filesInput.files && filesInput.files.length) {
            for (let i = 0; i < filesInput.files.length; i++) {
                fd.append('files', filesInput.files[i]);
            }
        }

        // group members from table
        const members = [];
        const tbody = document.getElementById('group-members-body');
        if (tbody) {
            for (let r = 0; r < tbody.rows.length; r++) {
                const row = tbody.rows[r];
                const name = row.querySelector('input[name="member_name"]')?.value;
                const email = row.querySelector('input[name="member_email"]')?.value;
                const dept = row.querySelector('input[name="member_department"]')?.value;
                const div = row.querySelector('input[name="member_division"]')?.value;
                const year = row.querySelector('select[name="member_year"]')?.value;
                if (name && email) members.push({ name, email, department: dept, division: div, year });
            }
        }
        if (members.length) {
            fd.append('members', JSON.stringify(members));
        }

        // show basic feedback
        const submitBtn = form.querySelector('button[type="submit"]');
        const oldText = submitBtn.textContent;
        submitBtn.disabled = true;
        submitBtn.textContent = 'Creating...';

    const result = await API.addProject(fd);

        submitBtn.disabled = false;
        submitBtn.textContent = oldText;

        if (result && (result._id || result.project_id || result.id || result.message)) {
            // Redirect to my projects or highlight new project
            alert('Project created successfully');
            // If server returned mongo id in project_id, pass as query param
            const newId = result._id || result.project_id || result.id || null;
            if (newId) window.location = `my_projects.html?new=${newId}`;
            else window.location = 'my_projects.html';
        } else if (result && result.error) {
            alert('Failed to create project: ' + result.error);
        } else {
            alert('Failed to create project');
        }
    } catch (err) {
        console.error('submit error', err);
        alert('Failed to create project: ' + (err.message || err));
        const form = document.getElementById('project-form');
        if (form) form.querySelector('button[type="submit"]').disabled = false;
    }
}