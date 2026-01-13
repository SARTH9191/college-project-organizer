# 🎓 College Project Organizer

A comprehensive web application for managing college projects with Role-Based Access Control (RBAC) for Students, Faculty, and Administrators.

![Node.js](https://img.shields.io/badge/Node.js-18+-green)
![Express](https://img.shields.io/badge/Express-4.x-blue)
![MongoDB](https://img.shields.io/badge/MongoDB-8.x-brightgreen)
![License](https://img.shields.io/badge/License-MIT-yellow)
![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)

---

> 📚 **Quick Links:** [Installation](#-installation) • [API Docs](./API_REFERENCE.md) • [Contributing](./CONTRIBUTING.md) • [Deployment](./DEPLOYMENT.md)

---

## 📋 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Prerequisites](#-prerequisites)
- [Installation](#-installation)
- [Configuration](#-configuration)
- [Usage](#-usage)
- [API Reference](#-api-reference)
- [Project Structure](#-project-structure)
- [Screenshots](#-screenshots)
- [Contributing](#-contributing)
- [License](#-license)

## ✨ Features

### 👨‍🎓 For Students
- Create and manage project proposals
- Upload project files and documentation
- Submit projects to faculty for review
- Track project status and feedback
- View approved and patented projects in public gallery

### 👨‍🏫 For Faculty
- Review submitted student projects
- Approve or request corrections
- Provide detailed feedback
- Upload proof files for patents
- Mark projects as patented or published

### 👨‍💼 For Administrators
- Create and manage faculty accounts
- Enable/disable user accounts
- View system-wide statistics
- Export project data

### 🎨 Modern UI/UX
- Dark theme with glass morphism effects
- Responsive design (desktop & mobile)
- Real-time form validation
- Role-based navigation

## 🛠 Tech Stack

| Category | Technology |
|----------|------------|
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB (primary), MySQL (optional mirror) |
| **Authentication** | JWT (JSON Web Tokens) |
| **File Upload** | Multer |
| **Export** | ExcelJS |
| **Frontend** | HTML5, CSS3, JavaScript |
| **Testing** | Jest, Supertest |

## 📋 Prerequisites

Before running this project, ensure you have:

- **Node.js** v18 or higher ([Download](https://nodejs.org/))
- **MongoDB** v6 or higher ([Download](https://www.mongodb.com/try/download/community))
- **Git** ([Download](https://git-scm.com/))

Optional:
- **MySQL** v8 (for hybrid database setup)

## 🚀 Installation

### 1. Clone the Repository

```bash
git clone https://github.com/SARTH9191/college-project-organizer.git
cd college-project-organizer
```

> 📝 **Note:** Replace `SARTH9191` with your actual GitHub username

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

```bash
# Copy the example environment file
cp .env.example .env

# Edit .env with your configuration
# See Configuration section below
```

### 4. Start MongoDB

```bash
# On Windows
mongod

# On macOS/Linux
sudo systemctl start mongod
```

### 5. Run the Application

```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

### 6. Access the Application

Open your browser and navigate to:
- **Application**: http://localhost:3000
- **API Health**: http://localhost:3000/api/health

## ⚙️ Configuration

Create a `.env` file in the project root with the following variables:

```env
# Server
PORT=3000
NODE_ENV=development

# JWT Secret (REQUIRED - use a strong random string)
JWT_SECRET=your-super-secret-jwt-key-minimum-32-characters

# MongoDB
MONGO_URI=mongodb://127.0.0.1:27017/college_project_organizer

# Admin Credentials (REQUIRED)
ADMIN_EMAIL=admin@vit.edu
ADMIN_PASSWORD=your-secure-admin-password

# MySQL (Optional)
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=college_project_organizer

# CORS
CORS_ORIGIN=*
```

### Generating a Secure JWT Secret

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## 📖 Usage

### Default Login Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@vit.edu | (set in .env) |
| Student | firstname.surname##@vit.edu | (registered) |
| Faculty | faculty@vit.edu | (created by admin) |

### Workflow

1. **Admin** creates faculty accounts
2. **Students** register and create projects
3. **Students** submit projects to assigned faculty
4. **Faculty** reviews and approves/rejects projects
5. **Faculty** can mark approved projects as patented or published
6. **Public** can view published/patented projects

## 📚 API Reference

See [API_REFERENCE.md](./API_REFERENCE.md) for complete API documentation.

### Quick Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/student/register` | Register new student |
| POST | `/api/auth/student/login` | Student login |
| POST | `/api/auth/faculty/login` | Faculty login |
| POST | `/api/auth/admin/login` | Admin login |
| GET | `/api/projects/my` | Get student's projects |
| POST | `/api/projects` | Create new project |
| PUT | `/api/projects/:id/decision` | Faculty decision on project |
| GET | `/api/public/projects` | Public project gallery |

## 📁 Project Structure

See [PROJECT_STRUCTURE.md](./PROJECT_STRUCTURE.md) for detailed structure.

```
college-project-organizer/
├── src/
│   ├── config/          # Database & app configuration
│   ├── controllers/     # Request handlers
│   ├── middleware/      # Auth, validation, error handling
│   ├── models/          # Mongoose schemas
│   ├── routes/          # API routes
│   └── utils/           # Helper functions
├── public/              # Public static files
├── uploads/             # User uploaded files (gitignored)
├── css/                 # Stylesheets
├── js/                  # Frontend JavaScript
├── login/               # Login pages
├── students/            # Student dashboard pages
├── faculty/             # Faculty dashboard pages
├── admin/               # Admin dashboard pages
├── tests/               # Test files
├── scripts/             # Database scripts
├── server.js            # Application entry point
├── package.json         # Dependencies
├── .env.example         # Environment template
└── README.md            # This file
```

## 📸 Screenshots

### Login Page
![Login Page](./screenshots/login.png)
*Dark themed login page with role selection*

### Student Dashboard
![Student Dashboard](./screenshots/student-dashboard.png)
*Project management interface for students*

### Faculty Review
![Faculty Review](./screenshots/faculty-review.png)
*Project review and approval interface*

### Public Gallery
![Public Gallery](./screenshots/public-gallery.png)
*Public view of approved projects*

> Note: Add screenshots to a `screenshots/` folder

## 🧪 Testing

```bash
# Run all tests
npm test

# Run tests with coverage
npm run test:coverage
```

## 🤝 Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for guidelines.

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](./LICENSE) file for details.

## 👥 Authors

- **DBMS Course Project Team** - *Initial work*

## 🙏 Acknowledgments

- VIT University for project guidance
- [Express.js](https://expressjs.com/) community
- [MongoDB](https://www.mongodb.com/) documentation
- All contributors and testers

---

Made with ❤️ for DBMS Course Project
