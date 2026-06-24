const Scholarship = require('../models/Scholarship');
const Application = require('../models/Application');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');
const { createAdminNotification } = require('../utils/notificationHelper');
const { getModelNameByRole } = require('../utils/modelHelper');

// @desc Get scholarships
// @route GET /api/scholarships
// @access Public
exports.getScholarships = asyncHandler(async (req, res, next) => {
  const { q } = req.query;
  const filter = { isPublished: true, status: 'approved' }; // Only show approved and published scholarships to public
  if (q) {
    const regex = new RegExp(q, 'i');
    filter.$or = [{ title: regex }, { description: regex }, { providerName: regex }];
  }
  const items = await Scholarship.find(filter).sort({ createdAt: -1 }).limit(50);
  res.status(200).json({ success: true, count: items.length, data: items });
});

// @desc Get my scholarships
// @route GET /api/scholarships/my
// @access Private/Provider
exports.getMyScholarships = asyncHandler(async (req, res, next) => {
  const items = await Scholarship.find({ provider: req.user._id }).sort({ createdAt: -1 });
  res.status(200).json({ success: true, count: items.length, data: items });
});

// @desc Get single scholarship
// @route GET /api/scholarships/:id
// @access Public
exports.getScholarship = asyncHandler(async (req, res, next) => {
  const item = await Scholarship.findById(req.params.id);
  if (!item) return next(new ErrorResponse('Scholarship not found', 404));

  // If not published or not approved, only owner and admin can see it
  const isOwner = req.user && item.provider.toString() === req.user._id.toString();
  const isAdmin = req.user && req.user.role === 'admin';

  if (!item.isPublished || item.status !== 'approved') {
    if (!isOwner && !isAdmin) {
      return next(new ErrorResponse('This scholarship is not currently available', 404));
    }
  }

  res.status(200).json({ success: true, data: item });
});

// @desc Create scholarship
// @route POST /api/scholarships
// @access Provider/Admin
exports.createScholarship = asyncHandler(async (req, res, next) => {
  try {
    // Check if provider is verified
    if (req.user.role === 'provider' && !req.user.isVerified) {
      return next(new ErrorResponse('Your account is pending verification. You cannot post scholarships until approved by an administrator.', 403));
    }

    req.body.provider = req.user._id;
    req.body.providerName = req.user.name;
    req.body.providerRole = getModelNameByRole(req.user.role);

    // Default status flow: Providers must wait for admin approval
    if (req.user.role === 'admin') {
      req.body.status = 'approved';
      req.body.isPublished = true;
    } else {
      req.body.status = 'pending';
      req.body.isPublished = false;
    }

    console.log('Creating scholarship with body:', JSON.stringify(req.body, null, 2));
    const item = await Scholarship.create(req.body);

    // Emit socket event for real-time update
    if (req.app.get('io')) {
      req.app.get('io').emit('newScholarship', item);
    }

    // Create admin notification
    await createAdminNotification(
      'New Scholarship Request',
      `${item.title} was submitted for review by ${item.providerName || req.user.name}.`,
      'info',
      null,
      req
    );

    res.status(201).json({ success: true, data: item });
  } catch (err) {
    console.error('Error creating scholarship:', err);
    return next(new ErrorResponse(err.message, 400));
  }
});

// @desc Update scholarship
// @route PUT /api/scholarships/:id
// @access Provider/Admin
exports.updateScholarship = asyncHandler(async (req, res, next) => {
  let item = await Scholarship.findById(req.params.id);
  if (!item) return next(new ErrorResponse('Scholarship not found', 404));

  const isOwner = item.provider.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';
  if (!isOwner && !isAdmin) return next(new ErrorResponse('Not authorized', 403));

  // If provider updates, reset status to pending (requires re-approval)
  if (req.user.role === 'provider') {
    req.body.status = 'pending';
    req.body.isPublished = false;
  }

  item = await Scholarship.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });

  // Emit socket event for real-time update
  if (req.app.get('io')) {
    req.app.get('io').emit('scholarshipUpdated', item);
  }

  // Create admin notification for update
  if (req.user.role === 'provider') {
    const { createAdminNotification } = require('../utils/notificationHelper');
    await createAdminNotification(
      'Scholarship Updated',
      `${item.title} was updated by ${req.user.name} and requires re-review.`,
      'info',
      null,
      req
    );
  }

  res.status(200).json({ success: true, data: item });
});

// @desc Delete scholarship
// @route DELETE /api/scholarships/:id
// @access Provider/Admin
exports.deleteScholarship = asyncHandler(async (req, res, next) => {
  const item = await Scholarship.findById(req.params.id);
  if (!item) return next(new ErrorResponse('Scholarship not found', 404));

  console.log(`Delete attempt on scholarship: ${item.title} (${item._id})`);
  console.log('By user:', req.user._id, 'role:', req.user.role);

  const isAdmin = req.user.role?.toLowerCase() === 'admin';
  const isOwner = String(item.provider) === String(req.user._id);

  if (!isAdmin && !isOwner) {
    return next(new ErrorResponse('Not authorized to delete this scholarship', 403));
  }

  const scholarshipId = item._id;

  try {
    // Delete all applications associated with this scholarship
    await Application.deleteMany({ scholarship: scholarshipId });

    // Delete the scholarship itself
    await Scholarship.findByIdAndDelete(scholarshipId);

    // Emit socket event for real-time delete
    if (req.app.get('io')) {
      req.app.get('io').emit('scholarshipDeleted', scholarshipId);
    }

    res.status(200).json({
      success: true,
      message: 'Scholarship and associated applications deleted successfully'
    });
  } catch (err) {
    console.error('Error during scholarship deletion:', err);
    return next(new ErrorResponse('Delete failed at database level', 500));
  }
});
// @desc Get all scholarships (Admin)
// @route GET /api/scholarships/admin/all
// @access Private/Admin
exports.getAllScholarshipsAdmin = asyncHandler(async (req, res, next) => {
  const items = await Scholarship.find().sort({ createdAt: -1 });
  res.status(200).json({ success: true, count: items.length, data: items });
});

// @desc Update scholarship status (Approve/Reject)
// @route PUT /api/scholarships/:id/status
// @access Private/Admin
exports.updateScholarshipStatus = asyncHandler(async (req, res, next) => {
  const { status, adminMessage } = req.body;

  if (!['approved', 'rejected'].includes(status)) {
    return next(new ErrorResponse('Please provide a valid status (approved or rejected)', 400));
  }

  let item = await Scholarship.findById(req.params.id);
  if (!item) return next(new ErrorResponse('Scholarship not found', 404));

  item.status = status;
  item.adminMessage = adminMessage || '';

  // If rejected, ensure it's not published
  if (status === 'rejected') {
    item.isPublished = false;
  }

  await item.save();

  // Create notification for provider
  const Notification = require('../models/Notification');
  await Notification.create({
    recipient: item.provider,
    title: `Scholarship ${status.charAt(0).toUpperCase() + status.slice(1)}`,
    message: `Your scholarship "${item.title}" has been ${status}${status === 'rejected' ? `. Reason: ${adminMessage}` : '. You can now publish it.'}`,
    type: status === 'approved' ? 'success' : 'warning'
  });

  // Emit socket event for real-time update
  if (req.app.get('io')) {
    req.app.get('io').emit('scholarshipStatusUpdated', item);
    req.app.get('io').emit(`newNotification_${item.provider}`, {
      title: `Scholarship ${status}`,
      message: `Your scholarship "${item.title}" has been ${status}`
    });
  }

  res.status(200).json({ success: true, data: item });
});

// @desc Publish scholarship (by provider after approval)
// @route PUT /api/scholarships/:id/publish
// @access Private/Provider
exports.publishScholarship = asyncHandler(async (req, res, next) => {
  let item = await Scholarship.findById(req.params.id);
  if (!item) return next(new ErrorResponse('Scholarship not found', 404));

  // Check ownership
  if (item.provider.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return next(new ErrorResponse('Not authorized to publish this scholarship', 403));
  }

  // Check if approved
  if (item.status !== 'approved') {
    return next(new ErrorResponse('Scholarship must be approved by admin before publishing', 400));
  }

  item.isPublished = true;
  await item.save();

  if (req.app.get('io')) {
    req.app.get('io').emit('scholarshipPublished', item);
  }

  res.status(200).json({ success: true, data: item });
});
