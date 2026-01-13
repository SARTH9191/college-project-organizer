const bcrypt = require('bcryptjs');

// Hash a password
async function hashPassword(password) {
    return bcrypt.hash(password, 8);
}

// Verify a password
async function verifyPassword(password, hashedPassword) {
    return bcrypt.compare(password, hashedPassword);
}

module.exports = {
    hashPassword,
    verifyPassword
};