const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const adminSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please enter admin name'],
        trim: true
    },
    email: {
        type: String,
        required: [true, 'Please enter admin email'],
        unique: true,
        lowercase: true,
        trim: true,
        match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email']
    },
    phone: {
        type: String,
        unique: true,
        sparse: true,
        trim: true,
        match: [/^\d{10}$/, 'Please enter a 10-digit phone number']
    },
    password: {
        type: String,
        required: [true, 'Please enter a password'],
        minlength: [6, 'Password must be at least 6 characters'],
        select: false
    },
    role: {
        type: String,
        default: 'admin',
        immutable: true
    },
    profilePicture: {
        type: String,
        default: 'default-avatar.png'
    },
    permissions: {
        canManageUsers: { type: Boolean, default: true },
        canManageProviders: { type: Boolean, default: true },
        canManageScholarships: { type: Boolean, default: true },
        canManageApplications: { type: Boolean, default: true },
        canManageSettings: { type: Boolean, default: true }
    },
    resetPasswordToken: String,
    resetPasswordExpire: Date,
    createdAt: {
        type: Date,
        default: Date.now
    },
    lastLoginAt: {
        type: Date
    }
});

// Encrypt password before saving
adminSchema.pre('save', async function (next) {
    if (!this.isModified('password')) {
        return next();
    }
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

// Sign JWT and return
adminSchema.methods.getSignedJwtToken = function () {
    return jwt.sign(
        { id: this._id, role: 'admin' },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRE }
    );
};

// Match password
adminSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

// Generate and hash password token
adminSchema.methods.getResetPasswordToken = function () {
    const resetToken = crypto.randomBytes(20).toString('hex');

    this.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    this.resetPasswordExpire = Date.now() + 10 * 60 * 1000; // 10 minutes

    return resetToken;
};

module.exports = mongoose.model('Admin', adminSchema);
