const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    refPath: 'userModel',
    required: true
  },
  userModel: {
    type: String,
    required: true,
    enum: ['User', 'Provider', 'Admin'],
    default: 'User'
  },
  scholarship: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Scholarship',
    required: true
  },
  status: {
    type: String,
    enum: ['applied', 'shortlisted', 'rejected', 'awarded', 'issue'],
    default: 'applied'
  },
  issueMessage: {
    type: String,
    trim: true
  },
  isResubmission: {
    type: Boolean,
    default: false
  },
  submissionDate: {
    type: Date,
    default: Date.now
  },
  documents: [{
    name: String,
    url: String
  }],
  personalDetails: {
    fullName: String,
    email: String,
    phone: String,
    address: String
  },
  educationDetails: {
    institution: String,
    course: String,
    year: String,
    gpa: String,
    applicantType: String,
    applicantTypeOthers: String
  },
  familyDetails: {
    fatherName: String,
    fatherOccupation: String,
    motherName: String,
    motherOccupation: String,
    annualIncome: Number
  },
  bankDetails: {
    accountName: String,
    accountNumber: String,
    bankName: String,
    branchName: String,
    ifscCode: String
  },
  passportPhoto: String,
  scholarshipData: mongoose.Schema.Types.Mixed,
  additionalInfo: {
    type: String,
    trim: true
  },
  notes: [{
    content: String,
    addedBy: {
      type: mongoose.Schema.Types.ObjectId,
      refPath: 'notes.addedByRole'
    },
    addedByRole: {
      type: String,
      enum: ['User', 'Provider', 'Admin'],
      default: 'User'
    },
    addedAt: {
      type: Date,
      default: Date.now
    }
  }]
}, {
  timestamps: true
});

// Ensure a user can only apply once per scholarship
applicationSchema.index({ user: 1, scholarship: 1 }, { unique: true });

// Add a pre-save hook to validate application deadline
applicationSchema.pre('save', async function (next) {
  // Only check deadline for new applications
  if (!this.isNew) {
    return next();
  }

  try {
    const scholarship = await mongoose.model('Scholarship').findById(this.scholarship);
    if (!scholarship) {
      throw new Error('Scholarship not found');
    }

    const now = new Date();
    const deadline = new Date(scholarship.deadline);
    // Set deadline to very end of the day (23:59:59.999) to be inclusive
    deadline.setHours(23, 59, 59, 999);

    if (now > deadline) {
      throw new Error('Application deadline has passed');
    }

    next();
  } catch (err) {
    next(err);
  }
});

// Static method to check if user has already applied
applicationSchema.statics.hasApplied = async function (userId, scholarshipId) {
  const application = await this.findOne({ user: userId, scholarship: scholarshipId });
  return !!application;
};

module.exports = mongoose.model('Application', applicationSchema);
