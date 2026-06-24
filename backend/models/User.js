const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please enter your name'],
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
  username: {
    type: String,
    unique: true,
    sparse: true,
    trim: true
  },
  role: {
    type: String,
    default: 'user',
    immutable: true
  },
  profilePicture: {
    type: String,
    default: 'default-avatar.png'
  },
  profile: {
    dateOfBirth: Date,
    gender: { type: String, default: 'Female' },
    phone: String,
    religion: String,
    community: String,
    address: {
      street: String,
      city: { type: String, default: 'Chennai' },
      district: String,
      state: { type: String, default: 'Tamil Nadu' },
      country: { type: String, default: 'India' },
      pincode: String
    },
    college: String,
    course: String,
    year: String,
    gpa: Number,
    lastYearMarks: Number,
    tenthMarks: Number,
    disability: {
      status: { type: Boolean, default: false },
      detail: String
    },
    diseases: [String],
    documents: { type: Array, default: [] },
    education: [{
      level: String,
      fieldOfStudy: String,
      institution: String,
      yearOfPassing: Number,
      percentage: Number
    }],
    familyDetails: {
      fatherName: String,
      fatherOccupation: String,
      motherName: String,
      motherOccupation: String,
      annualIncome: Number,
      numberOfSiblings: Number
    },
    bankDetails: {
      accountName: String,
      accountNumber: String,
      bankName: String,
      branchName: String,
      ifscCode: String
    },
    othersCategory: {
      isDifferentlyAbled: { type: String, enum: ['Yes', 'No', 'None'], default: 'No' }
    }
  },
  savedScholarships: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Scholarship'
  }],
  resetPasswordToken: String,
  resetPasswordExpire: Date,
  isBlocked: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Encrypt password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Sign JWT and return
userSchema.methods.getSignedJwtToken = function () {
  return jwt.sign(
    { id: this._id, role: this.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE }
  );
};

// Match user entered password to hashed password in database
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Generate and hash password token
userSchema.methods.getResetPasswordToken = function () {
  const resetToken = crypto.randomBytes(20).toString('hex');

  // Hash token and set to resetPasswordToken field
  this.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');

  // Set expire
  this.resetPasswordExpire = Date.now() + 10 * 60 * 1000; // 10 minutes

  return resetToken;
};

module.exports = mongoose.model('User', userSchema);
