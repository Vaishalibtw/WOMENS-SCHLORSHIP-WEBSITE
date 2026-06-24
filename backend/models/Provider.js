const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const providerSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please enter provider name'],
        trim: true
    },
    email: {
        type: String,
        unique: true,
        sparse: true,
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
        default: 'provider',
        immutable: true
    },
    profilePicture: {
        type: String,
        default: 'default-avatar.png'
    },
    organizationDetails: {
        organizationName: String,
        organizationType: {
            type: String,
            enum: ['Government', 'NGO', 'Private', 'Educational Institution', 'Corporate', 'Other']
        },
        registrationNumber: String,
        website: String,
        address: {
            street: String,
            city: String,
            district: String,
            state: String,
            country: String,
            pincode: String
        },
        contactPerson: {
            name: String,
            designation: String,
            email: String,
            phone: String
        }
    },
    myScholarships: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Scholarship'
    }],
    isVerified: {
        type: Boolean,
        default: false
    },
    verificationDocuments: {
        type: Array,
        default: []
    },
    resetPasswordToken: String,
    resetPasswordExpire: Date,
    isBlocked: {
        type: Boolean,
        default: false
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    lastLoginAt: {
        type: Date
    }
});

// Encrypt password before saving
providerSchema.pre('save', async function (next) {
    if (!this.isModified('password')) {
        return next();
    }
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

// Sign JWT and return
providerSchema.methods.getSignedJwtToken = function () {
    return jwt.sign(
        { id: this._id, role: 'provider' },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRE }
    );
};

// Match password
providerSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

// Generate and hash password token
providerSchema.methods.getResetPasswordToken = function () {
    const resetToken = crypto.randomBytes(20).toString('hex');

    this.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    this.resetPasswordExpire = Date.now() + 10 * 60 * 1000; // 10 minutes

    return resetToken;
};

module.exports = mongoose.model('Provider', providerSchema);
