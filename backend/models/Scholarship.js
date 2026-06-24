const mongoose = require('mongoose');

const scholarshipSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please enter scholarship title'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Please enter scholarship description']
  },
  provider: {
    type: mongoose.Schema.Types.ObjectId,
    refPath: 'providerRole',
    required: true
  },
  providerName: {
    type: String,
    required: true
  },
  providerRole: {
    type: String,
    enum: ['Provider', 'Admin'],
    default: 'Provider'
  },
  category: {
    type: String,
    required: [true, 'Please select a category'],
    enum: [
      'Merit-based',
      'Need-based',
      'Minority',
      'Sports',
      'Arts',
      'Science',
      'Technology',
      'Other'
    ]
  },
  educationLevel: {
    type: [String],
    required: [true, 'Please select education level'],
    enum: [
      'High School',
      'Undergraduate',
      'Postgraduate',
      'Doctorate',
      'Diploma',
      'Vocational'
    ]
  },
  fieldOfStudy: {
    type: [String],
    required: [true, 'Please enter field of study']
  },
  amount: {
    type: Number,
    required: [true, 'Please enter scholarship amount']
  },
  deadline: {
    type: Date,
    required: [true, 'Please enter application deadline']
  },
  eligibility: {
    minAge: {
      type: Number,
      min: 0
    },
    maxAge: {
      type: Number,
      min: 0
    },
    gender: {
      type: String,
      enum: ['Female', 'Any'],
      default: 'Female'
    },
    minGPA: {
      type: Number,
      min: 0,
      max: 10
    },
    isMinGPARequired: {
      type: Boolean,
      default: false
    },
    whoShouldApply: {
      type: String,
      enum: ['College student', 'School student', 'others', 'Any'],
      default: 'Any'
    },
    whoShouldApplyOthers: {
      type: String,
      default: ''
    },
    isWhoShouldApplyRequired: {
      type: Boolean,
      default: false
    },
    nationality: [String],
    location: [String],
    otherRequirements: [String]
  },
  // Enhanced document requirements with detailed specifications
  documentRequirements: {
    enabled: {
      type: Boolean,
      default: false
    },
    documents: [{
      name: {
        type: String,
        required: true,
        trim: true
      },
      description: {
        type: String,
        trim: true
      },
      isRequired: {
        type: Boolean,
        default: true
      },
      fileTypes: [{
        type: String,
        enum: ['PDF', 'DOC', 'DOCX', 'JPG', 'JPEG', 'PNG'],
        default: 'PDF'
      }],
      maxSizeInMB: {
        type: Number,
        default: 5,
        min: 0.1,
        max: 50
      }
    }]
  },
  requireBankDetails: {
    type: Boolean,
    default: false
  },
  requireFamilyDetails: {
    type: Boolean,
    default: false
  },
  requirePassportPhoto: {
    type: Boolean,
    default: false
  },
  additionalScholarshipFields: [{
    name: String,
    fieldType: { type: String, enum: ['text', 'number', 'date', 'select'] },
    options: [String],
    isRequired: { type: Boolean, default: false }
  }],
  announcements: [{
    title: String,
    content: String,
    date: { type: Date, default: Date.now }
  }],
  documentsRequired: [String], // Keep for backward compatibility
  applicationProcess: {
    type: String,
    required: [true, 'Please describe the application process']
  },
  website: String,
  contactEmail: {
    type: String,
    match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email']
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  adminMessage: {
    type: String,
    default: ''
  },
  isPublished: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better query performance
scholarshipSchema.index({ title: 'text', description: 'text', 'fieldOfStudy': 'text' });
scholarshipSchema.index({ category: 1 });
scholarshipSchema.index({ 'educationLevel': 1 });
scholarshipSchema.index({ deadline: 1 });
scholarshipSchema.index({ status: 1 });

// Virtual for applications
scholarshipSchema.virtual('applications', {
  ref: 'Application',
  localField: '_id',
  foreignField: 'scholarship',
  justOne: false
});

// Update updatedAt timestamp before saving
scholarshipSchema.pre('save', function (next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Scholarship', scholarshipSchema);
