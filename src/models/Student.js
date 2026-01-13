/**
 * Student Model
 * Represents a student user in the system
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const StudentSchema = new mongoose.Schema({
    prn: {
        type: String,
        required: [true, 'PRN is required'],
        unique: true,
        trim: true,
        validate: {
            validator: function(v) {
                return /^1[0-9]{2}[0-9]{5}$/.test(v);
            },
            message: 'PRN must be 8 digits in format 1XXYYYYY (1 + 2 year digits + 5 unique digits)'
        }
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
        match: [
            /^[a-zA-Z]+\.[a-zA-Z]+[0-9]{2,3}@vit\.edu$/,
            'Please enter a valid VIT email address (firstname.surname##@vit.edu or firstname.surname###@vit.edu)'
        ]
    },
    password: {
        type: String,
        required: [true, 'Password is required'],
        minlength: [8, 'Password must be at least 8 characters']
    },
    department: {
        type: String,
        required: [true, 'Department is required'],
        enum: {
            values: ['Computer Science', 'Information Technology', 'Electronics', 'Mechanical', 'Civil', 'Electrical', 'Chemical', 'Biotechnology', 'Other'],
            message: '{VALUE} is not a valid department'
        },
        trim: true
    },
    year: {
        type: String,
        enum: {
            values: ['FY', 'SY', 'TY', 'BTech'],
            message: '{VALUE} is not a valid year'
        },
        required: [true, 'Year is required']
    },
    division: {
        type: String,
        required: [true, 'Division is required']
    },
    phone: {
        type: String,
        trim: true
    }
}, {
    timestamps: true
});

// Hash password before saving
StudentSchema.pre('save', async function(next) {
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
StudentSchema.methods.verifyPassword = async function(password) {
    return bcrypt.compare(password, this.password);
};

// Remove password from JSON output
StudentSchema.methods.toJSON = function() {
    const student = this.toObject();
    delete student.password;
    return student;
};

module.exports = mongoose.models.Student || mongoose.model('Student', StudentSchema);
