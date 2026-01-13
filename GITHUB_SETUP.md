# 🚀 GitHub Setup Guide

Quick guide to initialize your repository and push to GitHub.

## Prerequisites

- [ ] Git installed on your system
- [ ] GitHub account created
- [ ] Project files ready (this directory)

---

## Step 1: Verify .gitignore

Ensure `.gitignore` includes:

```bash
# Check current .gitignore
cat .gitignore

# Should include:
# - node_modules/
# - .env
# - uploads/
# - uploads_new/
```

✅ Already configured in this project!

---

## Step 2: Remove Sensitive Files (if any)

```bash
# Check if .env exists
ls -la | grep .env

# If .env exists, ensure it's NOT tracked
git rm --cached .env 2>/dev/null || echo ".env not tracked"

# Remove uploads from tracking
git rm -r --cached uploads/ 2>/dev/null || echo "uploads not tracked"
git rm -r --cached uploads_new/ 2>/dev/null || echo "uploads_new not tracked"
```

---

## Step 3: Initialize Git Repository

```bash
# Initialize git (if not already done)
git init

# Check status
git status
```

---

## Step 4: Create Repository on GitHub

### Option A: Via GitHub Website

1. Go to https://github.com/new
2. Repository name: `college-project-organizer`
3. Description: `A comprehensive college project management system with RBAC`
4. Visibility: **Public** or **Private**
5. **DO NOT** initialize with README (we already have one)
6. Click "Create repository"

### Option B: Via GitHub CLI

```bash
# Install GitHub CLI first: https://cli.github.com/

# Login
gh auth login

# Create repository
gh repo create college-project-organizer --public --source=. --remote=origin
```

---

## Step 5: Add All Files

```bash
# Add all files
git add .

# Verify what will be committed
git status

# Should NOT include:
# - .env files
# - node_modules/
# - uploads/
```

---

## Step 6: Create Initial Commit

```bash
# Commit all files
git commit -m "feat: initial commit - College Project Organizer

- Student project management system
- Faculty review and approval workflow
- Admin dashboard for user management
- JWT authentication with RBAC
- MongoDB integration
- File upload functionality
- Comprehensive API documentation
- Test suite included"
```

---

## Step 7: Add Remote and Push

```bash
# Add remote (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/college-project-organizer.git

# Verify remote
git remote -v

# Rename branch to main (if needed)
git branch -M main

# Push to GitHub
git push -u origin main
```

---

## Step 8: Verify Upload

1. Visit: `https://github.com/YOUR_USERNAME/college-project-organizer`
2. Check that files are present
3. Verify README.md displays correctly
4. Ensure `.env` is **NOT** visible

---

## Step 9: Update Repository URLs

After creating the repository, update these files with your actual GitHub username:

### In package.json

```json
"repository": {
  "type": "git",
  "url": "https://github.com/YOUR_USERNAME/college-project-organizer.git"
}
```

### In README.md

Update clone URL:
```bash
git clone https://github.com/YOUR_USERNAME/college-project-organizer.git
```

### Commit the changes

```bash
git add package.json README.md
git commit -m "docs: update repository URLs"
git push
```

---

## Step 10: Configure Repository Settings

### On GitHub Website:

1. **About Section** (right sidebar)
   - Description: `College project management system with role-based access control`
   - Website: Your deployment URL (if any)
   - Topics: `nodejs`, `express`, `mongodb`, `jwt`, `rbac`, `student-management`

2. **Security** (Settings → Security)
   - Enable Dependabot alerts
   - Enable Dependabot security updates

3. **Actions** (Settings → Actions)
   - Allow all actions and reusable workflows

4. **Branch Protection** (Settings → Branches)
   - Add rule for `main` branch
   - ✓ Require pull request reviews
   - ✓ Require status checks to pass

---

## Common Issues & Solutions

### Issue: "Permission denied (publickey)"

**Solution:**
```bash
# Use HTTPS instead of SSH
git remote set-url origin https://github.com/YOUR_USERNAME/college-project-organizer.git

# Or setup SSH keys: https://docs.github.com/en/authentication
```

### Issue: "Updates were rejected"

**Solution:**
```bash
# If you initialized with README on GitHub
git pull origin main --allow-unrelated-histories
git push origin main
```

### Issue: Large files error

**Solution:**
```bash
# Remove large files from git history
git filter-branch --tree-filter 'rm -rf uploads/' HEAD

# Or use git-lfs for large files
git lfs install
git lfs track "*.pdf"
```

---

## Next Steps

After successful upload:

1. [ ] Add repository description and topics
2. [ ] Enable GitHub Issues
3. [ ] Create first release/tag
4. [ ] Add contributors
5. [ ] Setup CI/CD (already configured in `.github/workflows/ci.yml`)
6. [ ] Add screenshots to `screenshots/` folder
7. [ ] Update CHANGELOG.md for releases
8. [ ] Consider adding badges to README

### Create First Release

```bash
# Tag version
git tag -a v1.0.0 -m "Release version 1.0.0"
git push origin v1.0.0

# Or via GitHub: Releases → Create a new release
```

---

## Maintenance

### Regular Updates

```bash
# Pull latest changes
git pull origin main

# Make changes, then commit
git add .
git commit -m "type: description"
git push origin main
```

### Commit Message Convention

Follow [Conventional Commits](https://www.conventionalcommits.org/):

- `feat:` New feature
- `fix:` Bug fix
- `docs:` Documentation changes
- `style:` Code style changes
- `refactor:` Code refactoring
- `test:` Test updates
- `chore:` Build/tooling changes

---

## 🎉 Success!

Your project is now on GitHub! Share it:

```
📦 Repository: https://github.com/YOUR_USERNAME/college-project-organizer
📖 Documentation: Well-documented with API reference
🧪 Tests: Included and ready to run
🔒 Security: Best practices implemented
```

---

**Need help?** Check the [GitHub Docs](https://docs.github.com/) or [create an issue](https://github.com/YOUR_USERNAME/college-project-organizer/issues).
