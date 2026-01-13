# 🚀 Deployment Guide

This guide covers deployment options for the College Project Organizer application.

## Table of Contents

- [Prerequisites](#prerequisites)
- [Environment Setup](#environment-setup)
- [Local Deployment](#local-deployment)
- [Cloud Deployment](#cloud-deployment)
  - [Heroku](#heroku)
  - [Railway](#railway)
  - [DigitalOcean](#digitalocean)
  - [AWS](#aws)
- [Database Setup](#database-setup)
- [Security Checklist](#security-checklist)
- [Troubleshooting](#troubleshooting)

---

## Prerequisites

- Node.js 18+ installed
- MongoDB 6+ (local or cloud)
- Git installed
- Cloud platform account (for cloud deployment)

---

## Environment Setup

### 1. Required Environment Variables

Create a `.env` file with:

```env
# Server Configuration
PORT=3000
NODE_ENV=production

# JWT Secret (CRITICAL - use strong random string)
JWT_SECRET=your-64-character-hex-string-here

# MongoDB (use MongoDB Atlas for production)
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/college_project_organizer?retryWrites=true&w=majority

# Admin Credentials
ADMIN_EMAIL=admin@yourdomain.com
ADMIN_PASSWORD=your-super-secure-password

# CORS (set to your frontend domain)
CORS_ORIGIN=https://yourdomain.com
```

### 2. Generate Secure JWT Secret

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## Local Deployment

### Development Mode

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

### Production Mode (Local)

```bash
# Set environment
export NODE_ENV=production  # Linux/Mac
# OR
$env:NODE_ENV="production"  # Windows PowerShell

# Start server
npm start
```

---

## Cloud Deployment

### Heroku

#### 1. Install Heroku CLI

```bash
# Download from https://devcenter.heroku.com/articles/heroku-cli
```

#### 2. Deploy

```bash
# Login
heroku login

# Create app
heroku create your-app-name

# Set environment variables
heroku config:set NODE_ENV=production
heroku config:set JWT_SECRET=your-secret-here
heroku config:set MONGO_URI=your-mongodb-uri
heroku config:set ADMIN_EMAIL=admin@yourdomain.com
heroku config:set ADMIN_PASSWORD=your-password

# Deploy
git push heroku main

# Open app
heroku open
```

#### 3. Add MongoDB Atlas

```bash
# Set MongoDB Atlas connection string
heroku config:set MONGO_URI="mongodb+srv://user:pass@cluster.mongodb.net/dbname"
```

---

### Railway

#### 1. Install Railway CLI (optional)

```bash
npm install -g @railway/cli
```

#### 2. Deploy via GitHub

1. Go to [Railway.app](https://railway.app)
2. Click "New Project" → "Deploy from GitHub repo"
3. Select your repository
4. Add environment variables in Railway dashboard
5. Deploy!

#### 3. Or Deploy via CLI

```bash
# Login
railway login

# Initialize
railway init

# Add variables
railway variables set NODE_ENV=production
railway variables set JWT_SECRET=your-secret
railway variables set MONGO_URI=your-mongodb-uri

# Deploy
railway up
```

---

### DigitalOcean

#### 1. Create Droplet

- Choose Ubuntu 22.04 LTS
- Minimum: 1GB RAM, 1 vCPU
- Add SSH key

#### 2. SSH into Droplet

```bash
ssh root@your-droplet-ip
```

#### 3. Install Dependencies

```bash
# Update system
apt update && apt upgrade -y

# Install Node.js 18
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
apt install -y nodejs

# Install PM2
npm install -g pm2

# Install Git
apt install -y git
```

#### 4. Clone and Setup

```bash
# Clone repository
git clone https://github.com/YOUR_USERNAME/college-project-organizer.git
cd college-project-organizer

# Install dependencies
npm install --production

# Create .env file
nano .env
# (paste your environment variables)

# Start with PM2
pm2 start server.js --name "college-organizer"
pm2 startup
pm2 save
```

#### 5. Setup Nginx (optional)

```bash
# Install Nginx
apt install -y nginx

# Configure Nginx
nano /etc/nginx/sites-available/college-organizer

# Paste configuration:
```

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
# Enable site
ln -s /etc/nginx/sites-available/college-organizer /etc/nginx/sites-enabled/
systemctl restart nginx
```

---

### AWS (EC2 + MongoDB Atlas)

#### 1. Launch EC2 Instance

- AMI: Ubuntu Server 22.04 LTS
- Instance Type: t2.micro (free tier) or t2.small
- Security Group: Allow HTTP (80), HTTPS (443), SSH (22)

#### 2. Connect and Setup

```bash
# SSH into instance
ssh -i your-key.pem ubuntu@ec2-ip-address

# Follow same steps as DigitalOcean (above)
```

#### 3. Setup SSL with Let's Encrypt

```bash
# Install Certbot
apt install -y certbot python3-certbot-nginx

# Get certificate
certbot --nginx -d your-domain.com
```

---

## Database Setup

### MongoDB Atlas (Recommended for Production)

#### 1. Create Account

- Visit [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
- Sign up for free

#### 2. Create Cluster

- Choose Free Tier (M0)
- Select region closest to your users
- Create cluster

#### 3. Configure Access

```bash
# Database Access
- Add database user with password
- Save credentials

# Network Access
- Add IP: 0.0.0.0/0 (allow from anywhere)
- OR add specific IPs for better security
```

#### 4. Get Connection String

- Click "Connect" → "Connect your application"
- Copy connection string
- Replace `<password>` and `<dbname>`

---

## Security Checklist

### Before Deployment

- [ ] Strong JWT_SECRET (64+ characters)
- [ ] Secure admin password
- [ ] `.env` file NOT in Git
- [ ] `uploads/` folder in `.gitignore`
- [ ] MongoDB credentials secured
- [ ] CORS configured for specific domain
- [ ] SSL/HTTPS enabled
- [ ] Run `npm audit fix`
- [ ] Update all dependencies
- [ ] Set NODE_ENV=production
- [ ] File upload size limits configured
- [ ] Rate limiting enabled (if needed)

### Environment Variables Checklist

```bash
✓ NODE_ENV=production
✓ JWT_SECRET (strong, random)
✓ MONGO_URI (MongoDB Atlas recommended)
✓ ADMIN_EMAIL (your domain)
✓ ADMIN_PASSWORD (strong password)
✓ PORT (default 3000)
✓ CORS_ORIGIN (your domain, not *)
```

---

## Troubleshooting

### Application won't start

```bash
# Check logs
pm2 logs college-organizer

# Or for direct node
node server.js
```

### Database connection failed

- Verify MONGO_URI is correct
- Check MongoDB Atlas IP whitelist
- Ensure database user has correct permissions

### Port already in use

```bash
# Find process on port 3000
lsof -i :3000  # Mac/Linux
netstat -ano | findstr :3000  # Windows

# Kill process
kill -9 <PID>  # Mac/Linux
taskkill /PID <PID> /F  # Windows
```

### File upload errors

```bash
# Ensure uploads directory exists and has permissions
mkdir -p uploads
chmod 755 uploads
```

### JWT errors

- Ensure JWT_SECRET is set
- Check token expiration (default 7 days)
- Clear browser cookies/localStorage

---

## Monitoring

### PM2 Monitoring

```bash
# View status
pm2 status

# View logs
pm2 logs

# Monitor resources
pm2 monit

# Restart app
pm2 restart college-organizer
```

### Health Check

```bash
# Check if app is running
curl http://localhost:3000/api/health

# Expected response:
# {"status":"ok","mongodb":"connected","timestamp":"..."}
```

---

## Backup Strategy

### Database Backup

```bash
# MongoDB dump
mongodump --uri="your-mongodb-uri" --out=/backup/$(date +%Y%m%d)

# Restore
mongorestore --uri="your-mongodb-uri" /backup/20260113
```

### File Uploads Backup

```bash
# Backup uploads folder
tar -czf uploads-backup-$(date +%Y%m%d).tar.gz uploads/

# Restore
tar -xzf uploads-backup-20260113.tar.gz
```

---

## Scaling Considerations

### For High Traffic

1. **Use Load Balancer**: Nginx, AWS ELB
2. **Multiple Instances**: PM2 cluster mode
3. **CDN**: CloudFlare for static assets
4. **Database**: MongoDB sharding/replication
5. **Caching**: Redis for session management
6. **File Storage**: AWS S3 instead of local uploads

### PM2 Cluster Mode

```bash
pm2 start server.js -i max --name "college-organizer"
```

---

## Need Help?

- 📚 [Documentation](./README.md)
- 🐛 [Report Issues](https://github.com/YOUR_USERNAME/college-project-organizer/issues)
- 💬 [Discussions](https://github.com/YOUR_USERNAME/college-project-organizer/discussions)

---

**Made with ❤️ for DBMS Course Project**
