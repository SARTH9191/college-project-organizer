require('dotenv').config();
const fs = require('fs').promises;
const path = require('path');
const mysql = require('mysql2/promise');

async function runMigration() {
    try {
        const pool = await mysql.createPool({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME,
            waitForConnections: true,
            connectionLimit: 1
        });

        console.log('Running password fields migration...');
        const sql = await fs.readFile(path.join(__dirname, '003_add_password_fields.sql'), 'utf8');
        await pool.query(sql);
        console.log('Successfully added password fields');
        await pool.end();
        
    } catch (err) {
        console.error('Migration failed:', err);
        process.exit(1);
    }
}

runMigration();