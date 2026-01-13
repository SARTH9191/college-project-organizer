# Security Policy

## Supported Versions

We release patches for security vulnerabilities. Which versions are eligible for receiving such patches depends on the CVSS v3.0 Rating:

| Version | Supported          |
| ------- | ------------------ |
| 1.0.x   | :white_check_mark: |

## Reporting a Vulnerability

We take the security of College Project Organizer seriously. If you believe you have found a security vulnerability, please report it to us as described below.

### Please do the following:

1. **Do not** open a public GitHub issue for the vulnerability
2. Email your findings to your-email@example.com (replace with actual email)
3. Include the following information:
   - Type of issue (e.g. buffer overflow, SQL injection, cross-site scripting, etc.)
   - Full paths of source file(s) related to the manifestation of the issue
   - The location of the affected source code (tag/branch/commit or direct URL)
   - Any special configuration required to reproduce the issue
   - Step-by-step instructions to reproduce the issue
   - Proof-of-concept or exploit code (if possible)
   - Impact of the issue, including how an attacker might exploit it

### What to expect:

- We will acknowledge your email within 48 hours
- We will provide a more detailed response within 7 days
- We will work with you to understand and resolve the issue
- We will keep you informed of the progress

## Security Best Practices

When deploying this application:

1. **Environment Variables**: Never commit `.env` files to version control
2. **JWT Secret**: Use a strong, unique JWT secret (min 32 characters)
3. **Database**: Use strong passwords and limit network exposure
4. **HTTPS**: Always use HTTPS in production
5. **Updates**: Keep dependencies updated (`npm audit` and `npm audit fix`)
6. **File Uploads**: Validate file types and sizes
7. **Rate Limiting**: Implement rate limiting for API endpoints
8. **CORS**: Configure CORS appropriately for your domain

## Known Security Features

- Password hashing using bcrypt
- JWT-based authentication
- Role-based access control (RBAC)
- Input validation and sanitization
- File upload restrictions
- Environment variable management

Thank you for helping keep College Project Organizer and our users safe!
