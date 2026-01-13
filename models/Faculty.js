const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const FacultySchema = new mongoose.Schema({
    faculty_id: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        match: [/@vit\.edu$/, 'Please enter a valid VIT email address (@vit.edu)']
    },
    password: {
        type: String,
        required: true,
        minlength: 8
    },
    department: {
        type: String,
        required: true
    },
    phone: {
        type: String,
        trim: true
    },
    // Only admin-created accounts should be allowed; self-registration disabled
    isActive: { type: Boolean, default: true },
    isAutoRegistered: { type: Boolean, default: false }
}, {
    timestamps: true
});

// Hash password before saving
FacultySchema.pre('save', async function(next) {
    if (this.isModified('password')) {
        this.password = await bcrypt.hash(this.password, 8);
    }
    next();
});

// Method to check password
FacultySchema.methods.verifyPassword = async function(password) {
    return bcrypt.compare(password, this.password);
};

module.exports = mongoose.models.Faculty || mongoose.model('Faculty', FacultySchema);
