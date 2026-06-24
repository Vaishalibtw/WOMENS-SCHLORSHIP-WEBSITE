const fs = require('fs');
const path = require('path');
const { getModelByRole } = require('../utils/modelHelper');
const asyncHandler = require('../middleware/async');
const ErrorResponse = require('../utils/errorResponse');

// @desc    Get current profile
// @route   GET /api/users/me
// @access  Private
exports.getProfile = asyncHandler(async (req, res, next) => {
  const Model = getModelByRole(req.user.role);
  const user = await Model.findById(req.user.id);
  if (!user) return next(new ErrorResponse('User not found', 404));
  res.status(200).json({ success: true, data: user });
});

// @desc    Update profile
// @route   PUT /api/users/update-profile
// @access  Private
exports.updateProfile = asyncHandler(async (req, res, next) => {
  const Model = getModelByRole(req.user.role);
  const fieldsToUpdate = {};

  // Custom logic to handle nested profile object merging
  if (req.body.profile) {
    const user = await Model.findById(req.user.id);
    const existingProfile = user.profile ? user.profile.toObject() : {};
    fieldsToUpdate.profile = { ...existingProfile, ...req.body.profile };
  }

  // Handle organization details for providers
  if (req.body.organizationDetails && req.user.role === 'provider') {
    const user = await Model.findById(req.user.id);
    const existingOrg = user.organizationDetails ? user.organizationDetails.toObject() : {};
    fieldsToUpdate.organizationDetails = { ...existingOrg, ...req.body.organizationDetails };
  }

  if (req.body.name) fieldsToUpdate.name = req.body.name;
  if (req.body.email) fieldsToUpdate.email = req.body.email;
  if (req.body.phone) fieldsToUpdate.phone = req.body.phone;

  const user = await Model.findByIdAndUpdate(req.user.id, fieldsToUpdate, {
    new: true,
    runValidators: true,
  });

  // Emit socket event for real-time updates
  if (req.app.get('io')) {
    req.app.get('io').emit(`profileUpdated_${user._id}`, user);
    req.app.get('io').emit('profileUpdated', user);
  }

  res.status(200).json({ success: true, data: user });
});

// @desc    Upload profile picture
// @route   POST /api/users/upload-avatar
// @access  Private
exports.uploadProfilePicture = asyncHandler(async (req, res, next) => {
  if (!req.file) {
    return next(new ErrorResponse('Please upload a file', 400));
  }

  const Model = getModelByRole(req.user.role);
  const user = await Model.findByIdAndUpdate(
    req.user.id,
    { profilePicture: `/uploads/${req.file.filename}` },
    { new: true }
  );

  res.status(200).json({ success: true, data: user });
});

// @desc    Remove profile picture
// @route   DELETE /api/users/remove-avatar
// @access  Private
exports.removeProfilePicture = asyncHandler(async (req, res, next) => {
  const Model = getModelByRole(req.user.role);
  const user = await Model.findById(req.user.id);

  if (!user) {
    return next(new ErrorResponse('User not found', 404));
  }

  // Delete the file if it's not the default one
  if (user.profilePicture && !user.profilePicture.includes('default-avatar.png')) {
    const filePath = path.join(__dirname, '..', user.profilePicture);
    if (fs.existsSync(filePath)) {
      try {
        fs.unlinkSync(filePath);
      } catch (err) {
        console.error('Error deleting file:', err);
      }
    }
  }

  user.profilePicture = 'default-avatar.png';
  await user.save();

  res.status(200).json({ success: true, data: user });
});

// @desc    Upload document
// @route   POST /api/users/upload-document
// @access  Private
exports.uploadDocument = asyncHandler(async (req, res, next) => {
  if (!req.file) {
    return next(new ErrorResponse('Please upload a file', 400));
  }

  const newDocument = {
    name: req.body.name || req.file.originalname,
    url: `/uploads/${req.file.filename}`,
    type: req.file.mimetype
  };

  const Model = getModelByRole(req.user.role);

  // Determine which field to push to based on role
  let updateQuery = {};
  if (req.user.role === 'provider') {
    updateQuery = { $push: { verificationDocuments: newDocument } };
  } else {
    updateQuery = { $push: { 'profile.documents': newDocument } };
  }

  const updatedUser = await Model.findByIdAndUpdate(
    req.user.id,
    updateQuery,
    {
      new: true,
      runValidators: false,
      strict: false
    }
  );

  if (!updatedUser) {
    return next(new ErrorResponse('User not found', 404));
  }

  // Get the last added document
  const docs = req.user.role === 'provider' ? updatedUser.verificationDocuments : updatedUser.profile.documents;
  const savedDocument = docs[docs.length - 1];

  res.status(200).json({ success: true, data: updatedUser, document: savedDocument });
});

// @desc    Remove document
// @route   DELETE /api/users/remove-document
// @access  Private
exports.removeDocument = asyncHandler(async (req, res, next) => {
  const Model = getModelByRole(req.user.role);
  const user = await Model.findById(req.user.id);

  if (!user) {
    return next(new ErrorResponse('User not found', 404));
  }

  const docUrl = req.query.url;
  if (!docUrl) {
    return next(new ErrorResponse('Document URL is required', 400));
  }

  // Get document list
  let docs = [];
  if (req.user.role === 'provider') {
    docs = user.verificationDocuments || [];
  } else {
    docs = user.profile?.documents || [];
  }

  const docToDelete = docs.find(d =>
    d.url === docUrl ||
    decodeURIComponent(d.url) === decodeURIComponent(docUrl) ||
    d.url.trim() === docUrl.trim()
  );

  if (!docToDelete) {
    return next(new ErrorResponse('Document not found in your profile. Please refresh and try again.', 404));
  }

  // Delete actual file
  const filePath = path.join(__dirname, '..', docToDelete.url);
  if (fs.existsSync(filePath)) {
    try {
      fs.unlinkSync(filePath);
    } catch (err) {
      console.error('Error deleting file:', err);
    }
  }

  // Use a more robust way to remove from array
  if (req.user.role === 'provider') {
    user.verificationDocuments = user.verificationDocuments.filter(d => d.url !== docToDelete.url);
    user.markModified('verificationDocuments');
  } else {
    if (user.profile) {
      user.profile.documents = (user.profile.documents || []).filter(d => d.url !== docToDelete.url);
      user.markModified('profile.documents');
    }
  }

  await user.save({ validateBeforeSave: false });

  res.status(200).json({ success: true, data: user });
});

// @desc    Get current user notifications
// @route   GET /api/users/notifications
// @access  Private
exports.getNotifications = asyncHandler(async (req, res, next) => {
  const Notification = require('../models/Notification');
  const notifications = await Notification.find({
    $or: [
      { recipient: req.user.id },
      { recipient: null }
    ]
  }).sort({ createdAt: -1 }).limit(50);

  res.status(200).json({
    success: true,
    count: notifications.length,
    data: notifications
  });
});

// @desc    Mark notification as read
// @route   PUT /api/users/notifications/:id/read
// @access  Private
exports.markNotificationRead = asyncHandler(async (req, res, next) => {
  const Notification = require('../models/Notification');
  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, recipient: req.user.id },
    { read: true },
    { new: true }
  );

  if (!notification) {
    return next(new ErrorResponse('Notification not found', 404));
  }

  res.status(200).json({
    success: true,
    data: notification
  });
});

// @desc    Get all providers for users to contact
// @route   GET /api/users/providers
// @access  Private
exports.getProvidersList = asyncHandler(async (req, res, next) => {
  const Provider = require('../models/Provider');
  const providers = await Provider.find({ isVerified: true, isBlocked: false })
    .select('name profilePicture organizationDetails.organizationName')
    .sort({ name: 1 });

  res.status(200).json({
    success: true,
    count: providers.length,
    data: providers
  });
});
