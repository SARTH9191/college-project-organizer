require('dotenv').config({ path: '../.env' });
const mysql = require('mysql2');
const fs = require('fs');
const path = require('path');

// Database configuration
const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'college_project_organizer',
    multipleStatements: true
};

async function runMigration() {
    const connection = mysql.createConnection(dbConfig);
    
    try {
        console.log('Starting PRN migration...');
        
        // Read the migration SQL file
        const migrationSQL = fs.readFileSync(
            path.join(__dirname, '004_change_rollno_to_prn.sql'), 
            'utf8'
        );
        
        // Execute the migration
        await new Promise((resolve, reject) => {
            connection.query(migrationSQL, (error, results) => {
                if (error) {
                    console.error('Migration failed:', error);
                    reject(error);
                } else {
                    console.log('PRN migration completed successfully!');
                    console.log('Changed roll_no to prn and added department field.');
                    resolve(results);
                }
            });
        });
        
    } catch (error) {
        console.error('Error during migration:', error);
        process.exit(1);
    } finally {
        connection.end();
    }
}

// Run the migration if this file is executed directly
if (require.main === module) {
    runMigration();
}

module.exports = runMigration;