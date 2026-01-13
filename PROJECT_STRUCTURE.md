# 📁 Project Structure

This document describes the folder structure of the College Project Organizer application.

## Directory Tree

```
college-project-organizer/
│
├── 📁 src/                          # Source code (backend)
│   │
│   ├── 📁 config/                   # Configuration files
│   │   ├── database.js              # MongoDB & MySQL connection setup
│   │   ├── constants.js             # Application constants (roles, statuses, etc.)
│   │   └── index.js                 # Config module exports
│   │
│   ├── 📁 controllers/              # Request handlers (future expansion)
│   │   └── (empty - logic in routes for simplicity)
│   │
│   ├── 📁 middleware/               # Express middleware
│   │   ├── auth.js                  # JWT authentication & role checking
│   │   ├── errorHandler.js          # Global error handling
│   │   ├── validate.js              # Input validation middleware
│   │   └── index.js                 # Middleware exports
│   │
│   ├── 📁 models/                   # Mongoose schemas
│   │   ├── Student.js               # Student model
│   │   ├── Faculty.js               # Faculty model
│   │   ├── Project.js               # Project model
│   │   ├── Group.js                 # Group model
│   │   ├── GroupMember.js           # Group member model
│   │   ├── Submission.js            # Submission model
│   │   └── index.js                 # Model exports
│   │
│   ├── 📁 routes/                   # API route definitions
│   │   ├── auth.js                  # Authentication routes (/api/auth/*)
│   │   ├── projects.js              # Project routes (/api/projects/*)
│   │   ├── public.js                # Public routes (/api/public/*)
│   │   ├── insights.js              # Insights routes (/api/insights/*)
│   │   ├── api.js                   # General API routes (/api/*)
│   │   └── index.js                 # Route exports
│   │
│   └── 📁 utils/                    # Utility functions
│       ├── mirrorUtility.js         # MongoDB ↔ MySQL sync
│       ├── helpers.js               # Common helper functions
│       └── index.js                 # Utils exports
│
├── 📁 public/                       # Public-facing pages
│   ├── view_projects.html           # Public project gallery
│   ├── insights.html                # Insights dashboard
│   ├── insights_dashboard.html      # Alternative insights view
│   └── 📁 certificates/             # Certificate templates
│
├── 📁 login/                        # Login pages
│   ├── index.html                   # Main login page
│   ├── student.html                 # Student login
│   ├── student-register.html        # Student registration
│   ├── faculty.html                 # Faculty login
│   ├── faculty-register.html        # Faculty registration (disabled)
│   └── admin.html                   # Admin login
│
├── 📁 students/                     # Student dashboard pages
│   ├── my_projects.html             # View my projects
│   ├── add_project.html             # Create new project
│   ├── project_detail.html          # Project details
│   ├── add_student.html             # Add group member
│   └── submit_to_faculty.html       # Submit to faculty
│
├── 📁 faculty/                      # Faculty dashboard pages
│   ├── review_projects.html         # Review pending projects
│   ├── approved_projects.html       # View approved projects
│   └── submissions.html             # View student submissions
│
├── 📁 admin/                        # Admin dashboard pages
│   └── manage_faculty.html          # Faculty management
│
├── 📁 css/                          # Stylesheets
│   └── style.css                    # Main stylesheet
│
├── 📁 js/                           # Frontend JavaScript
│   ├── app.js                       # Main application logic
│   ├── api.js                       # API client functions
│   ├── auth-guard.js                # Frontend auth protection
│   ├── premium-ui.js                # UI enhancements
│   ├── profile-menu.js              # User profile menu
│   └── toast.js                     # Toast notifications
│
├── 📁 uploads/                      # User uploaded files (gitignored)
│   └── 📁 proofs/                   # Patent proof files
│       └── 📁 {projectId}/          # Organized by project ID
│
├── 📁 tests/                        # Test files
│   ├── auth.flow.test.js            # Authentication tests
│   ├── projects.lifecycle.test.js   # Project workflow tests
│   └── ...
│
├── 📁 scripts/                      # Database scripts
│   ├── drop_atlas_collections.js    # Drop MongoDB Atlas collections
│   ├── migrate_add_project_fields.js # Migration script
│   └── rehash_passwords.js          # Password rehashing utility
│
├── 📁 migrations/                   # SQL migrations
│   ├── 002_auth_tables.sql          # Auth tables migration
│   ├── 003_add_password_fields.sql  # Password fields migration
│   └── 004_change_rollno_to_prn.sql # PRN migration
│
├── 📄 server.js                     # Application entry point
├── 📄 package.json                  # Dependencies & scripts
├── 📄 .env.example                  # Environment template
├── 📄 .gitignore                    # Git ignore rules
├── 📄 schema.sql                    # MySQL schema
├── 📄 README.md                     # Project documentation
├── 📄 PROJECT_STRUCTURE.md          # This file
├── 📄 API_REFERENCE.md              # API documentation
├── 📄 CONTRIBUTING.md               # Contribution guidelines
└── 📄 LICENSE                       # MIT License
```

## Key Directories Explained

### `/src` - Backend Source Code

All backend logic is organized here following a modular architecture:

- **config/**: Database connections, environment configuration, and constants
- **middleware/**: Express middleware for authentication, validation, and error handling
- **models/**: Mongoose schemas defining the data structure
- **routes/**: API endpoint definitions with request handling logic
- **utils/**: Reusable utility functions

### `/public`, `/login`, `/students`, `/faculty`, `/admin`

Frontend HTML pages organized by user role and functionality.

### `/uploads`

User-uploaded files, organized by type:
- Root level: General project files
- `/proofs/{projectId}/`: Patent proof documents

**Note**: This directory is gitignored and created automatically at runtime.

### `/tests`

Jest test files for API testing.

### `/scripts` & `/migrations`

Database management scripts and SQL migrations for MySQL.

## File Naming Conventions

| Type | Convention | Example |
|------|------------|---------|
| Routes | `kebab-case.js` | `auth.js`, `projects.js` |
| Models | `PascalCase.js` | `Student.js`, `Project.js` |
| Middleware | `camelCase.js` | `errorHandler.js` |
| Utils | `camelCase.js` | `mirrorUtility.js` |
| HTML Pages | `snake_case.html` | `my_projects.html` |
| Tests | `*.test.js` | `auth.flow.test.js` |

## Import Patterns

```javascript
// Config
const { connectMongoDB, ROLES } = require('./src/config');

// Middleware
const { auth, checkRole, catchAsync } = require('./src/middleware');

// Models
const { Student, Faculty, Project } = require('./src/models');

// Routes
const { authRoutes, projectRoutes } = require('./src/routes');

// Utils
const { MirrorUtility, toObjectId } = require('./src/utils');
```

## Environment-Specific Files

| File | Purpose | Git Status |
|------|---------|------------|
| `.env.example` | Template for environment variables | ✅ Tracked |
| `.env` | Actual environment variables | ❌ Ignored |
| `.gitignore` | Git ignore rules | ✅ Tracked |
| `package-lock.json` | Dependency lock file | ❌ Ignored |
