const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const StudentSchema = new mongoose.Schema({
    prn: {
        type: String,
        required: true,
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
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
    match: [/^[a-zA-Z]+\.[a-zA-Z]+[0-9]{2,3}@vit\.edu$/, 'Please enter a valid VIT email address (firstname.surname##@vit.edu or firstname.surname###@vit.edu)']
    },
    password: {
        type: String,
        required: true,
        minlength: 8
    },
    department: {
        type: String,
        required: true,
        enum: ['Computer Science', 'Information Technology', 'Electronics', 'Mechanical', 'Civil', 'Electrical', 'Chemical', 'Biotechnology', 'Other'],
        trim: true
    },
    year: {
        type: String,
        enum: ['FY', 'SY', 'TY', 'BTech'],
        required: true
    },
    division: {
        type: String,
        required: true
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
        // If password already looks like a bcrypt hash, don't re-hash (useful when mirroring from MySQL)
        const looksHashed = typeof this.password === 'string' && this.password.startsWith('$2') && this.password.length >= 50;
        if (!looksHashed) {
            this.password = await bcrypt.hash(this.password, 8);
        }
    }
    next();
});

// Method to check password
StudentSchema.methods.verifyPassword = async function(password) {
    return bcrypt.compare(password, this.password);
};

module.exports = mongoose.models.Student || mongoose.model('Student', StudentSchema);
