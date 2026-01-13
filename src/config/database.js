/**
 * Database Configuration
 * Handles MongoDB and MySQL connections
 */

const mongoose = require('mongoose');
const mysql = require('mysql2/promise');

// MongoDB connection options
const mongoOptions = {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    serverSelectionTimeoutMS: 5000,
    heartbeatFrequencyMS: 2000
};

/**
 * Connect to MongoDB
 * @returns {Promise<void>}
 */
async function connectMongoDB() {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/college_project_organizer';
    
    mongoose.connection.on('error', err => {
        console.error('MongoDB connection error:', err);
    });

    mongoose.connection.on('disconnected', () => {
        console.log('MongoDB disconnected');
    });

    mongoose.connection.on('connected', () => {
        console.log('✅ MongoDB connected');
    });

    try {
        await mongoose.connect(mongoUri, mongoOptions);
        console.log(`✅ Connected to MongoDB at ${mongoUri}`);
        return true;
    } catch (err) {
        console.error('❌ MongoDB connection error:', err.message);
        return false;
    }
}

/**
 * Create MySQL connection pool
 * @returns {Promise<mysql.Pool|null>}
 */
async function connectMySQL() {
    if (!process.env.DB_HOST || !process.env.DB_USER || !process.env.DB_NAME) {
        console.log('⚠️ MySQL configuration not provided, skipping MySQL connection');
        return null;
    }

    try {
        const pool = mysql.createPool({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME,
            waitForConnections: true,
            connectionLimit: 10,
            queueLimit: 0
        });

        // Test connection
        await pool.query('SELECT 1');
        console.log('✅ Connected to MySQL database');
        
        return pool;
    } catch (err) {
        console.warn('⚠️ MySQL not connected (will use MongoDB only):', err.message);
        return null;
    }
}

/**
 * Check if MongoDB is connected
 * @returns {boolean}
 */
function isMongoConnected() {
    return mongoose.connection && mongoose.connection.readyState === 1;
}

/**
 * Ensure required MySQL columns exist
 * @param {mysql.Pool} db - MySQL connection pool
 */
async function ensureProjectColumns(db) {
    const required = {
        domain: 'domain VARCHAR(100) NULL',
        student_year: "student_year ENUM('FY','SY','TY','BTech') NULL",
        department: 'department VARCHAR(100) NULL',
        division: 'division VARCHAR(10) NULL',
        group_no: 'group_no INT NULL',
        problem_statement: 'problem_statement TEXT NULL'
    };

    const dbName = process.env.DB_NAME;
    if (!dbName) {
        console.warn('DB_NAME not set; skipping Projects columns migration');
        return;
    }

    try {
        const [results] = await db.query(
            'SELECT COLUMN_NAME FROM information_schema.columns WHERE table_schema = ? AND table_name = ?',
            [dbName, 'Projects']
        );
        
        const existing = new Set(results.map(r => r.COLUMN_NAME));
        const missing = Object.keys(required).filter(col => !existing.has(col));
        
        if (missing.length === 0) {
            console.log('✅ Projects table has all required columns');
            return;
        }

        const alterParts = missing.map(col => `ADD COLUMN ${required[col]}`);
        const alterSql = `ALTER TABLE Projects ${alterParts.join(', ')}`;
        
        await db.query(alterSql);
        console.log('✅ Added missing Projects columns:', missing.join(', '));
    } catch (err) {
        console.error('❌ Error checking/adding Projects columns:', err.message);
    }
}

module.exports = {
    connectMongoDB,
    connectMySQL,
    isMongoConnected,
    ensureProjectColumns,
    mongoOptions
};
