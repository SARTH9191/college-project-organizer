const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const Student = require('../models/Student');

(async () => {
    try {
        // Connect to MongoDB
        await mongoose.connect('mongodb://127.0.0.1:27017/college_project_organizer', {
            useNewUrlParser: true,
            useUnifiedTopology: true
        });
        console.log('Connected to MongoDB');

        // Fetch all students
        const students = await Student.find();
        console.log(`Found ${students.length} students`);

        for (const student of students) {
            // Reset to a known plain password; pre-save hook will hash
            student.password = '12345678'; // TODO: set per-user or prompt as needed
            await student.save();
            console.log(`Reset password for student: ${student.email}`);
        }

        console.log('Password rehashing complete');
        process.exit(0);
    } catch (err) {
        console.error('Error rehashing passwords:', err);
        process.exit(1);
    }
})();