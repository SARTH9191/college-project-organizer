/**
 * College Project Organizer - Server
 * Main entry point for the application
 * 
 * @author College Project Team
 * @version 1.0.0
 */

require('dotenv').config();

const express = require('express');
const path = require('path');
const cors = require('cors');
const fs = require('fs');

// Import configuration and middleware
const { connectMongoDB, connectMySQL, ensureProjectColumns } = require('./src/config/database');
const { errorHandler, notFoundHandler } = require('./src/middleware/errorHandler');

// Import routes
const { authRoutes, projectRoutes, publicRoutes, insightsRoutes, apiRoutes } = require('./src/routes');

// ============================================
// GLOBAL ERROR HANDLERS
// ============================================

process.on('uncaughtException', (err) => {
    console.error('❌ Uncaught Exception:', err.message);
    console.error(err.stack);
    process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
    console.error('❌ Unhandled Rejection at:', promise);
    console.error('Reason:', reason);
});

// ============================================
// EXPRESS APP SETUP
// ============================================

const app = express();
const isTest = process.env.NODE_ENV === 'test';

// Trust proxy (for production behind reverse proxy)
app.set('trust proxy', 1);

// CORS configuration
app.use(cors({
    origin: process.env.CORS_ORIGIN || '*',
    credentials: true
}));

// Body parsers
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ============================================
// STATIC FILES
// ============================================

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

// Serve static files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/css', express.static(path.join(__dirname, 'css')));
app.use('/js', express.static(path.join(__dirname, 'js')));
app.use('/login', express.static(path.join(__dirname, 'login')));
app.use('/public', express.static(path.join(__dirname, 'public')));
app.use('/admin', express.static(path.join(__dirname, 'admin')));
app.use('/students', express.static(path.join(__dirname, 'students')));
app.use('/faculty', express.static(path.join(__dirname, 'faculty')));

// ============================================
// API ROUTES
// ============================================

// Health check (no auth required)
app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        version: '1.0.0'
    });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/insights', insightsRoutes);
app.use('/api', apiRoutes);

// ============================================
// HTML ROUTES
// ============================================

// Root redirects to login
app.get('/', (req, res) => {
    res.redirect('/login');
});

// Serve HTML pages
app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, 'login', 'index.html'));
});

// Student pages
app.use('/students', express.static(path.join(__dirname, 'students')));

// Faculty pages
app.use('/faculty', express.static(path.join(__dirname, 'faculty')));

// Admin pages
app.use('/admin', express.static(path.join(__dirname, 'admin')));

// Public pages (certificates, insights, etc.)
app.get('/public/insights.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'insights.html'));
});

app.get('/public/view_projects.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'view_projects.html'));
});

// Fallback for SPA-style routing (if needed)
app.get('/index.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// ============================================
// ERROR HANDLING
// ============================================

// 404 handler for undefined routes
app.use(notFoundHandler);

// Global error handler
app.use(errorHandler);

// ============================================
// DATABASE CONNECTIONS & SERVER STARTUP
// ============================================

async function startServer() {
    const port = process.env.PORT || 3000;

    try {
        // Connect to MongoDB
        const mongoConnected = await connectMongoDB();
        if (!mongoConnected) {
            console.warn('⚠️ MongoDB not connected, some features may be unavailable');
        }

        // Connect to MySQL (optional)
        const mysqlPool = await connectMySQL();
        if (mysqlPool) {
            app.locals.db = mysqlPool;
            // Run migrations
            await ensureProjectColumns(mysqlPool);
        }

        // Start the server
        const server = app.listen(port, () => {
            console.log('═══════════════════════════════════════════');
            console.log('   🎓 College Project Organizer');
            console.log('═══════════════════════════════════════════');
            console.log(`   ✅ Server running on http://localhost:${port}`);
            console.log(`   📦 MongoDB: ${mongoConnected ? 'Connected' : 'Disconnected'}`);
            console.log(`   📦 MySQL: ${mysqlPool ? 'Connected' : 'Not configured'}`);
            console.log(`   🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
            console.log('═══════════════════════════════════════════');
        });

        // Handle port in use
        server.on('error', (err) => {
            if (err.code === 'EADDRINUSE') {
                console.error(`❌ Port ${port} is already in use`);
                console.log(`   Try: npx kill-port ${port}`);
                process.exit(1);
            }
            throw err;
        });

        // Graceful shutdown
        const gracefulShutdown = async (signal) => {
            console.log(`\n${signal} received. Shutting down gracefully...`);
            server.close(() => {
                console.log('✅ HTTP server closed');
                process.exit(0);
            });

            // Force close after 10s
            setTimeout(() => {
                console.error('⚠️ Forcing shutdown...');
                process.exit(1);
            }, 10000);
        };

        process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
        process.on('SIGINT', () => gracefulShutdown('SIGINT'));

    } catch (err) {
        console.error('❌ Failed to start server:', err.message);
        process.exit(1);
    }
}

// Start server unless in test mode
if (!isTest) {
    startServer();
}

// Export app for testing
module.exports = app;
