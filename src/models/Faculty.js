/**
 * Faculty Model
 * Represents a faculty member in the system
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const FacultySchema = new mongoose.Schema({
    faculty_id: {
        type: String,
        required: [true, 'Faculty ID is required'],
        unique: true,
        trim: true
    },
    name: {
        type: String,
        required: [true, 'Name is required'],
        trim: true
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        trim: true,
        lowercase: true,
        match: [/@vit\.edu$/, 'Please enter a valid VIT email address (@vit.edu)']
    },
    password: {
        type: String,
        required: [true, 'Password is required'],
        minlength: [8, 'Password must be at least 8 characters']
    },
    department: {
        type: String,
        required: [true, 'Department is required']
    },
    phone: {
        type: String,
        trim: true
    },
    isActive: {
        type: Boolean,
        default: true
    },
    isAutoRegistered: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

// Hash password before saving
FacultySchema.pre('save', async function(next) {
    if (this.isModified('password')) {
        // Skip re-hashing if password already looks like a bcrypt hash
        const looksHashed = typeof this.password === 'string' && 
                           this.password.startsWith('$2') && 
                           this.password.length >= 50;
        if (!looksHashed) {
            this.password = await bcrypt.hash(this.password, 10);
        }
    }
    next();
});

// Method to verify password
FacultySchema.methods.verifyPassword = async function(password) {
    return bcrypt.compare(password, this.password);
};

// Remove password from JSON output
FacultySchema.methods.toJSON = function() {
    const faculty = this.toObject();
    delete faculty.password;
    return faculty;
};

module.exports = mongoose.models.Faculty || mongoose.model('Faculty', FacultySchema);
