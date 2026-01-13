# Contributing to College Project Organizer

Thank you for considering contributing to the College Project Organizer! This document outlines the guidelines for contributing to this project.

## 📋 Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Setup](#development-setup)
- [Project Structure](#project-structure)
- [Coding Standards](#coding-standards)
- [Commit Guidelines](#commit-guidelines)
- [Pull Request Process](#pull-request-process)
- [Reporting Issues](#reporting-issues)

## 📜 Code of Conduct

By participating in this project, you agree to:
- Be respectful and inclusive
- Accept constructive criticism gracefully
- Focus on what is best for the community
- Show empathy towards other community members

## 🚀 Getting Started

1. Fork the repository
2. Clone your fork:
   ```bash
   git clone https://github.com/YOUR_USERNAME/college-project-organizer.git
   ```
3. Add the original repository as upstream:
   ```bash
   git remote add upstream https://github.com/ORIGINAL_OWNER/college-project-organizer.git
   ```

## 💻 Development Setup

### Prerequisites

- Node.js 16.x or higher
- MongoDB 4.4 or higher
- MySQL 8.0 or higher (optional, for mirroring)

### Installation

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create `.env` file from template:
   ```bash
   cp .env.example .env
   ```

3. Configure your environment variables

4. Start development server:
   ```bash
   npm run dev
   ```

## 📁 Project Structure

See [PROJECT_STRUCTURE.md](./PROJECT_STRUCTURE.md) for detailed documentation.

Key directories:
- `/src/config` - Configuration files
- `/src/models` - Mongoose models
- `/src/routes` - Express routes
- `/src/middleware` - Custom middleware
- `/src/utils` - Utility functions

## 📝 Coding Standards

### JavaScript Style

- Use ES6+ features
- Use `const` for constants, `let` for variables (avoid `var`)
- Use async/await over callbacks
- Use meaningful variable and function names
- Add JSDoc comments for functions

### Example:

```javascript
/**
 * Creates a new project in the database
 * @param {Object} projectData - The project data
 * @param {string} projectData.title - Project title
 * @param {string} projectData.description - Project description
 * @returns {Promise<Object>} The created project
 */
async function createProject(projectData) {
  const project = new Project(projectData);
  await project.save();
  return project;
}
```

### File Naming

- Models: PascalCase (e.g., `Student.js`, `GroupMember.js`)
- Routes/Middleware/Utils: camelCase (e.g., `auth.js`, `errorHandler.js`)
- Config: camelCase (e.g., `database.js`, `constants.js`)

### Error Handling

Use the `AppError` class for throwing errors:

```javascript
const { AppError } = require('../middleware/errorHandler');

if (!project) {
  throw new AppError('Project not found', 404);
}
```

Wrap async route handlers with `catchAsync`:

```javascript
const { catchAsync } = require('../middleware/errorHandler');

router.get('/projects', catchAsync(async (req, res) => {
  const projects = await Project.find();
  res.json(projects);
}));
```

### Security

- Never hardcode secrets
- Always validate user input
- Use parameterized queries
- Implement proper RBAC checks

## 📨 Commit Guidelines

Use conventional commit messages:

```
type(scope): description

[optional body]

[optional footer]
```

### Types:

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

### Examples:

```
feat(auth): add password reset functionality
fix(projects): resolve file upload validation issue
docs(readme): update installation instructions
refactor(middleware): consolidate error handling
```

## 🔄 Pull Request Process

1. **Create a branch** for your feature:
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make your changes** following the coding standards

3. **Test your changes**:
   ```bash
   npm test
   ```

4. **Commit your changes** with a descriptive message

5. **Push to your fork**:
   ```bash
   git push origin feature/your-feature-name
   ```

6. **Create a Pull Request** with:
   - Clear title describing the change
   - Description of what was changed and why
   - Reference to any related issues
   - Screenshots (if UI changes)

### PR Checklist:

- [ ] Code follows project style guidelines
- [ ] All tests pass
- [ ] Documentation updated (if needed)
- [ ] No console.log statements (unless intentional)
- [ ] No hardcoded values that should be in .env
- [ ] RBAC properly implemented for new routes

## 🐛 Reporting Issues

When reporting issues, please include:

1. **Title**: Clear, descriptive title
2. **Description**: Detailed description of the issue
3. **Steps to Reproduce**: How to reproduce the issue
4. **Expected Behavior**: What should happen
5. **Actual Behavior**: What actually happens
6. **Environment**:
   - Node.js version
   - MongoDB version
   - Operating System
7. **Screenshots**: If applicable
8. **Error Logs**: Relevant error messages

### Issue Template:

```markdown
## Description
[Describe the issue]

## Steps to Reproduce
1. [First step]
2. [Second step]
3. [...]

## Expected Behavior
[What should happen]

## Actual Behavior
[What actually happens]

## Environment
- Node.js: [version]
- MongoDB: [version]
- OS: [operating system]

## Additional Context
[Any other information]
```

## 🙏 Thank You!

Your contributions help make this project better for everyone. We appreciate your time and effort!
