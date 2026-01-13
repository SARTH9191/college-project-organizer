# 📚 API Reference

Complete API documentation for the College Project Organizer.

## Base URL

```
http://localhost:3000/api
```

## Authentication

Most endpoints require JWT authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## Response Format

All responses are in JSON format:

```json
{
  "data": { ... },
  "message": "Success message",
  "error": "Error message (if applicable)"
}
```

---

## 🔐 Authentication Routes

### POST `/auth/student/register`

Register a new student account.

**Authentication**: None

**Request Body**:
```json
{
  "prn": "12325001",
  "name": "John Doe",
  "email": "john.doe24@vit.edu",
  "password": "SecurePass123",
  "department": "Computer Science",
  "year": "TY",
  "division": "A",
  "phone": "9876543210"
}
```

**Response** `201 Created`:
```json
{
  "message": "Registration successful",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "prn": "12325001",
    "name": "John Doe",
    "department": "Computer Science"
  }
}
```

**Validation Rules**:
- PRN: 8 digits in format `1XXYYYYY`
- Email: Must match `firstname.surname##@vit.edu`
- Password: Minimum 8 characters

---

### POST `/auth/student/login`

Login as a student.

**Authentication**: None

**Request Body**:
```json
{
  "email": "john.doe24@vit.edu",
  "password": "SecurePass123"
}
```

**Response** `200 OK`:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "prn": "12325001",
    "name": "John Doe",
    "department": "Computer Science"
  }
}
```

---

### POST `/auth/faculty/login`

Login as a faculty member.

**Authentication**: None

**Request Body**:
```json
{
  "email": "prof.smith@vit.edu",
  "password": "FacultyPass123"
}
```

**Response** `200 OK`:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "faculty_id": "F001",
    "name": "Prof. Smith",
    "department": "Computer Science"
  }
}
```

---

### POST `/auth/admin/login`

Login as an administrator.

**Authentication**: None

**Request Body**:
```json
{
  "email": "admin@vit.edu",
  "password": "AdminPassword123"
}
```

**Response** `200 OK`:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "email": "admin@vit.edu",
    "role": "admin"
  }
}
```

---

### GET `/auth/profile`

Get current user's profile.

**Authentication**: Required (any role)

**Response** `200 OK`:
```json
{
  "prn": "12325001",
  "name": "John Doe",
  "email": "john.doe24@vit.edu",
  "department": "Computer Science",
  "year": "TY",
  "division": "A"
}
```

---

### POST `/auth/admin/faculty`

Create a new faculty account (Admin only).

**Authentication**: Required (admin)

**Request Body**:
```json
{
  "faculty_id": "F002",
  "name": "Dr. Jane Wilson",
  "email": "jane.wilson@vit.edu",
  "department": "Computer Science",
  "phone": "9876543210",
  "tempPassword": "TempPass123!"
}
```

**Response** `201 Created`:
```json
{
  "faculty": {
    "id": "60f7c2...",
    "faculty_id": "F002",
    "name": "Dr. Jane Wilson",
    "email": "jane.wilson@vit.edu",
    "department": "Computer Science",
    "isActive": true
  },
  "tempPassword": "ChangeMe123!"
}
```

---

## 📂 Project Routes

### POST `/projects`

Create a new project (Student only).

**Authentication**: Required (student)

**Content-Type**: `multipart/form-data`

**Request Body**:
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| title | string | Yes | Project title |
| description | string | Yes | Project description |
| subject | string | No | Subject name |
| semester | number | No | Semester (1-8) |
| year | number | No | Academic year |
| domain | string | No | Project domain |
| department | string | No | Department |
| division | string | No | Division |
| github_link | string | No | GitHub repository URL |
| youtube_link | string | No | YouTube demo URL |
| files | file[] | No | Project files (max 5) |
| faculty_email | string | No | Assign to faculty by email |

**Response** `201 Created`:
```json
{
  "_id": "60f7c2...",
  "title": "AI Chatbot",
  "description": "An intelligent chatbot...",
  "status": "draft",
  "student_id": "60f7c1...",
  "files": [...],
  "createdAt": "2024-01-15T10:30:00.000Z"
}
```

---

### GET `/projects/my`

Get current student's projects.

**Authentication**: Required (student)

**Response** `200 OK`:
```json
[
  {
    "_id": "60f7c2...",
    "title": "AI Chatbot",
    "status": "submitted",
    "assignedFaculty": {
      "name": "Prof. Smith",
      "email": "prof.smith@vit.edu"
    },
    "createdAt": "2024-01-15T10:30:00.000Z"
  }
]
```

---

### GET `/projects/:id`

Get project details.

**Authentication**: Required (any role)

**Response** `200 OK`:
```json
{
  "_id": "60f7c2...",
  "title": "AI Chatbot",
  "description": "An intelligent chatbot...",
  "status": "submitted",
  "student_id": {
    "name": "John Doe",
    "email": "john.doe24@vit.edu"
  },
  "assignedFaculty": {
    "name": "Prof. Smith",
    "email": "prof.smith@vit.edu"
  },
  "files": [...],
  "feedback": "Great progress!",
  "createdAt": "2024-01-15T10:30:00.000Z"
}
```

---

### PUT `/projects/:id`

Update a project (Student only, owner only).

**Authentication**: Required (student)

**Request Body**:
```json
{
  "title": "Updated Title",
  "description": "Updated description",
  "github_link": "https://github.com/user/project"
}
```

**Response** `200 OK`: Updated project object

---

### POST `/projects/:id/submit`

Submit project to faculty (Student only).

**Authentication**: Required (student)

**Request Body**:
```json
{
  "faculty_email": "prof.smith@vit.edu"
}
```

**Response** `200 OK`: Updated project with status `submitted`

---

### GET `/projects/assigned`

Get projects assigned to faculty (Faculty only).

**Authentication**: Required (faculty)

**Response** `200 OK`: Array of assigned projects

---

### PUT `/projects/:id/decision`

Make a decision on a project (Faculty only).

**Authentication**: Required (faculty)

**Request Body**:
```json
{
  "decision": "approve",
  "feedback": "Excellent work!"
}
```

**Decision Values**:
- `approve`: Approve the project
- `needs_correction`: Request corrections
- `patented`: Mark as patented (requires proof files)
- `public`: Publish with DOI

**For `public` decision**:
```json
{
  "decision": "public",
  "doi": "https://doi.org/10.1234/example",
  "feedback": "Published successfully"
}
```

---

### POST `/projects/:id/proofs`

Upload proof files for patent (Faculty only).

**Authentication**: Required (faculty)

**Content-Type**: `multipart/form-data`

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| proofs | file[] | Yes | Proof files (max 5) |

---

### GET `/projects/all`

Get all projects (Admin only).

**Authentication**: Required (admin)

---

## 🌐 Public Routes

### GET `/public/projects`

Get public projects (no auth required).

**Query Parameters**:
| Parameter | Type | Description |
|-----------|------|-------------|
| year | number | Filter by year |
| semester | number | Filter by semester |
| department | string | Filter by department |
| domain | string | Filter by domain |
| page | number | Page number (default: 1) |
| limit | number | Items per page (default: 50) |

**Response** `200 OK`:
```json
[
  {
    "_id": "60f7c2...",
    "title": "AI Chatbot",
    "description": "...",
    "status": "patented",
    "student_id": {
      "name": "John Doe",
      "department": "Computer Science"
    },
    "assignedFaculty": {
      "name": "Prof. Smith"
    },
    "doi": "https://doi.org/...",
    "proofFiles": [...]
  }
]
```

---

### GET `/public/export`

Export public projects to Excel.

**Query Parameters**: Same as `/public/projects`

**Response**: Excel file download

---

### GET `/public/stats`

Get public statistics.

**Response** `200 OK`:
```json
{
  "totalProjects": 150,
  "patentedProjects": 25,
  "publishedProjects": 45
}
```

---

## 📊 Insights Routes

### GET `/insights/data`

Get comprehensive insights data.

**Response** `200 OK`:
```json
{
  "totalProjects": 150,
  "statusDistribution": {
    "draft": 30,
    "submitted": 45,
    "approved": 50,
    "patented": 25
  },
  "departmentDistribution": {
    "Computer Science": 80,
    "Information Technology": 40,
    "Electronics": 30
  },
  "domainDistribution": {...},
  "monthlySubmissions": {...},
  "yearlyDistribution": {...},
  "generatedAt": "2024-01-15T10:30:00.000Z"
}
```

---

### GET `/insights/domain`

Aggregate projects by domain.

**Response** `200 OK`:
```json
[
  { "label": "Machine Learning", "count": 45 },
  { "label": "Web Development", "count": 38 },
  { "label": "IoT", "count": 22 }
]
```

---

### GET `/insights/year`

Aggregate projects by year.

---

### GET `/insights/department`

Aggregate projects by department.

---

### GET `/insights/category`

Aggregate projects by category/subject.

---

## 🛠 General API Routes

### GET `/health`

Health check endpoint.

**Response** `200 OK`:
```json
{
  "ok": true,
  "mongodb": true,
  "mysql": true,
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

---

### GET `/students`

List all students (Admin/Faculty only).

**Authentication**: Required (admin, faculty)

---

### GET `/faculty`

List all active faculty.

**Authentication**: None (public)

---

### POST `/groups`

Create a project group (Student only).

**Authentication**: Required (student)

---

### POST `/groups/:groupId/members`

Add member to group (Student only).

**Authentication**: Required (student)

---

### POST `/submissions`

Create a submission (Student only).

**Authentication**: Required (student)

---

### GET `/submissions`

List submissions with filters.

**Authentication**: Required (student, faculty)

---

## Error Codes

| Code | Description |
|------|-------------|
| 400 | Bad Request - Invalid input |
| 401 | Unauthorized - Authentication required |
| 403 | Forbidden - Insufficient permissions |
| 404 | Not Found - Resource doesn't exist |
| 409 | Conflict - Duplicate resource |
| 500 | Internal Server Error |
| 503 | Service Unavailable - Database connection issue |

## Rate Limiting

Currently no rate limiting is implemented. Consider adding rate limiting for production use.

## Pagination

Paginated endpoints return:
```json
{
  "rows": [...],
  "total": 100,
  "page": 1,
  "limit": 20
}
```
