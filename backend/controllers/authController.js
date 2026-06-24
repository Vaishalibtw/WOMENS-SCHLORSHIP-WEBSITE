const User = require('../models/User');
const Provider = require('../models/Provider');
const Admin = require('../models/Admin');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');
const crypto = require('crypto');
const { createAdminNotification } = require('../utils/notificationHelper');

// Helper function to get the appropriate model based on role
const getModelByRole = (role) => {
  switch (role) {
    case 'admin':
      return Admin;
    case 'provider':
      return Provider;
    case 'user':
    default:
      return User;
  }
};

// @desc    Register user or provider
// @route   POST /api/auth/register
// @access  Public
exports.register = asyncHandler(async (req, res, next) => {
  const { name, email, password, role, phone } = req.body;

  // Prevent anyone from registering as an admin through public registration
  let finalRole = role || 'user';
  if (finalRole === 'admin') {
    return next(new ErrorResponse('Admin registration is not allowed through this endpoint', 403));
  }

  const userData = {
    name,
    password,
    role: finalRole
  };

  if (email) userData.email = email;
  if (phone) userData.phone = phone;

  if (!email && !phone) {
    return next(new ErrorResponse('Please provide either an email or a phone number', 400));
  }

  // Get the appropriate model
  const Model = getModelByRole(finalRole);

  // Create user/provider
  const account = await Model.create(userData);

  // Emit socket event for admin dashboard
  if (req.app.get('io')) {
    req.app.get('io').emit('newUser', {
      name: account.name,
      email: account.email,
      role: account.role,
      createdAt: account.createdAt
    });
  }

  // Create admin notification
  if (finalRole === 'provider') {
    await createAdminNotification(
      'New Provider Registered',
      `${name} has registered as a provider and is awaiting verification.`,
      'alert',
      null,
      req
    );
  } else {
    await createAdminNotification(
      'New User Registered',
      `${name} has joined as a regular user.`,
      'info',
      null,
      req
    );
  }

  sendTokenResponse(account, 200, res);
});

// @desc    Login user/provider/admin
// @route   POST /api/auth/login
// @access  Public
exports.login = asyncHandler(async (req, res, next) => {
  let { contact, password, role } = req.body;

  // Validate contact & password
  if (!contact || !password) {
    return next(new ErrorResponse('Please provide email/phone and password', 400));
  }

  // Trim contact to avoid issues with accidental spaces
  contact = contact.trim();

  // Determine which model to use based on role hint (if provided)
  let account = null;
  let searchModels = [];

  if (role) {
    // If role is specified, search only in that collection
    const model = getModelByRole(role);
    searchModels = [{ model, roleName: role }];
  } else {
    // If no role specified, search in all collections
    searchModels = [
      { model: Admin, roleName: 'admin' },
      { model: Provider, roleName: 'provider' },
      { model: User, roleName: 'user' }
    ];
  }

  // Try to find the account in the specified model(s)
  for (const item of searchModels) {
    const { model: Model, roleName } = item;
    const query = {};

    // Check if contact is email, phone or username
    if (contact.includes('@')) {
      query.email = contact.toLowerCase();
    } else if (/^\d{10}$/.test(contact)) {
      query.phone = contact;
    } else {
      query.username = contact;
    }

    account = await Model.findOne(query).select('+password');

    if (account) {
      console.log(`Account found in ${roleName} collection for contact: ${contact}`);
      break;
    }
  }

  if (!account) {
    return next(new ErrorResponse('Invalid credentials', 401));
  }

  if (account.isBlocked) {
    return next(new ErrorResponse('Your account has been blocked by an administrator.', 403));
  }

  // Check if password matches
  const isMatch = await account.matchPassword(password);

  if (!isMatch) {
    console.log(`Login failed: Password mismatch for account [${contact}]`);
    return next(new ErrorResponse('Invalid credentials', 401));
  }

  // Update last login
  account.lastLoginAt = Date.now();
  await account.save({ validateBeforeSave: false });

  sendTokenResponse(account, 200, res);
});

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = asyncHandler(async (req, res, next) => {
  const Model = getModelByRole(req.user.role || 'user');
  const account = await Model.findById(req.user.id);

  if (!account) return next(new ErrorResponse('Account not found', 404));

  // Convert to plain object and add role
  const accountData = account.toObject();
  accountData.role = req.user.role;

  res.status(200).json({
    success: true,
    data: accountData
  });
});

// @desc    Forgot password
// @route   POST /api/auth/forgotpassword
// @access  Public
exports.forgotPassword = asyncHandler(async (req, res, next) => {
  const { email, role } = req.body;

  if (!email) {
    return next(new ErrorResponse('Please provide an email', 400));
  }

  // Search in appropriate model
  const searchModels = role ? [getModelByRole(role)] : [User, Provider, Admin];
  let account = null;

  for (const Model of searchModels) {
    account = await Model.findOne({ email });
    if (account) break;
  }

  if (!account) {
    return next(new ErrorResponse('No account with that email', 404));
  }

  // Get reset token
  const resetToken = account.getResetPasswordToken();

  await account.save({ validateBeforeSave: false });

  try {
    // In a normal flow we would send email from here
    // const { sendPasswordResetEmail } = require('../utils/emailService');
    // await sendPasswordResetEmail(account.email, resetToken, account.name);

    res.status(200).json({
      success: true,
      message: 'Reset token generated successfully.',
      resetToken, // Returning token for frontend EmailJS handling
      userName: account.name
    });
  } catch (err) {
    console.error('CRITICAL EMAIL ERROR:', err);
    account.resetPasswordToken = undefined;
    account.resetPasswordExpire = undefined;

    await account.save({ validateBeforeSave: false });

    // In development, return the actual error message to help debug
    const errorMessage = process.env.NODE_ENV === 'development'
      ? `Email could not be sent: ${err.message}`
      : 'Email could not be sent. Please try again later.';

    return next(new ErrorResponse(errorMessage, 500));
  }
});

// @desc    Reset password
// @route   PUT /api/auth/resetpassword/:resettoken
// @access  Public
exports.resetPassword = asyncHandler(async (req, res, next) => {
  // Get hashed token
  const resetPasswordToken = crypto
    .createHash('sha256')
    .update(req.params.resettoken)
    .digest('hex');

  // Search in all models
  let account = null;
  const models = [User, Provider, Admin];

  for (const Model of models) {
    account = await Model.findOne({
      resetPasswordToken,
      resetPasswordExpire: { $gt: Date.now() }
    });

    if (account) break;
  }

  if (!account) {
    return next(new ErrorResponse('Invalid token', 400));
  }

  // Set new password
  account.password = req.body.password;
  account.resetPasswordToken = undefined;
  account.resetPasswordExpire = undefined;
  await account.save();

  sendTokenResponse(account, 200, res);
});

// @desc    Update account details
// @route   PUT /api/auth/updatedetails
// @access  Private
exports.updateDetails = asyncHandler(async (req, res, next) => {
  const fieldsToUpdate = {
    name: req.body.name,
    email: req.body.email,
    phone: req.body.phone
  };

  // Add role-specific fields
  if (req.user.role === 'user' && req.body.profile) {
    fieldsToUpdate.profile = req.body.profile;
  } else if (req.user.role === 'provider' && req.body.organizationDetails) {
    fieldsToUpdate.organizationDetails = req.body.organizationDetails;
  }

  console.log(`Updating details for ${req.user.role} [${req.user.id}]`);

  const Model = getModelByRole(req.user.role);
  const account = await Model.findByIdAndUpdate(req.user.id, fieldsToUpdate, {
    new: true,
    runValidators: true
  });

  res.status(200).json({
    success: true,
    data: account
  });
});

// @desc    Update password
// @route   PUT /api/auth/updatepassword
// @access  Private
exports.updatePassword = asyncHandler(async (req, res, next) => {
  const Model = getModelByRole(req.user.role);
  const account = await Model.findById(req.user.id).select('+password');

  // Check current password
  if (!(await account.matchPassword(req.body.currentPassword))) {
    return next(new ErrorResponse('Password is incorrect', 401));
  }

  account.password = req.body.newPassword;
  await account.save();

  sendTokenResponse(account, 200, res);
});

// Get token from model, create cookie and send response
const sendTokenResponse = (account, statusCode, res) => {
  // Create token
  const token = account.getSignedJwtToken();

  const options = {
    expires: new Date(
      Date.now() + process.env.JWT_COOKIE_EXPIRE * 24 * 60 * 60 * 1000
    ),
    httpOnly: true
  };

  if (process.env.NODE_ENV === 'production') {
    options.secure = true;
  }

  // Convert account to plain object and ensure role is present
  const userData = account.toObject ? account.toObject() : account;
  if (!userData.role) {
    if (account.constructor.modelName === 'Admin') userData.role = 'admin';
    else if (account.constructor.modelName === 'Provider') userData.role = 'provider';
    else userData.role = 'user';
  }

  res
    .status(statusCode)
    .cookie('token', token, options)
    .json({
      success: true,
      token,
      user: userData
    });
};
