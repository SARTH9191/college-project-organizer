require('dotenv').config();
const mysql = require('mysql2/promise');
const fs = require('fs').promises;
const path = require('path');
const bcrypt = require('bcryptjs');

async function runMigration() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
        multipleStatements: true
    });

    try {
        console.log('Running authentication tables migration...');
        const sql = await fs.readFile(path.join(__dirname, '002_auth_tables.sql'), 'utf8');
        await connection.query(sql);
        console.log('Migration completed successfully');

        // Create default admin account
        const adminEmail = 'admin@vit.edu';
        const adminPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'admin123', 8);
        
        try {
            await connection.query(
                'INSERT INTO Admins (email, password, name) VALUES (?, ?, ?)',
                [adminEmail, adminPassword, 'System Admin']
            );
            console.log('Default admin account created');
        } catch (err) {
            if (err.code === 'ER_DUP_ENTRY') {
                console.log('Admin account already exists');
            } else {
                throw err;
            }
        }
    } catch (err) {
        console.error('Migration failed:', err);
        process.exit(1);
    } finally {
        await connection.end();
    }
}

runMigration();