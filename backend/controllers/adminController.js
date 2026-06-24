const User = require('../models/User');
const Provider = require('../models/Provider');
const Admin = require('../models/Admin');
const Scholarship = require('../models/Scholarship');
const Application = require('../models/Application');
const AdminSettings = require('../models/AdminSettings');
const Notification = require('../models/Notification');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');
const { createAdminNotification } = require('../utils/notificationHelper');

// Helper to create notifications
const createNotification = async (title, message, type = 'info', recipient = null) => {
    try {
        await Notification.create({ title, message, type, recipient });
    } catch (err) {
        console.error('Error creating notification:', err);
    }
};

// @desc    Get dashboard statistics
// @route   GET /api/admin/stats
// @access  Private/Admin
exports.getStats = asyncHandler(async (req, res, next) => {
    const totalUsers = await User.countDocuments();
    const totalProviders = await Provider.countDocuments();
    const totalScholarships = await Scholarship.countDocuments();
    const publishedScholarships = await Scholarship.countDocuments({ isPublished: true, status: 'approved' });
    const pendingScholarships = await Scholarship.countDocuments({ status: 'pending' });
    const pendingApplications = await Application.countDocuments({ status: 'applied' });
    const awardedApplications = await Application.countDocuments({ status: 'awarded' });

    res.status(200).json({
        success: true,
        data: {
            totalUsers,
            totalProviders,
            totalScholarships,
            publishedScholarships,
            pendingScholarships,
            pendingApplications,
            awardedApplications,
            activeScholarships: publishedScholarships // Now correctly represents live scholarships
        }
    });
});

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private/Admin
exports.getUsers = asyncHandler(async (req, res, next) => {
    const users = await User.find().select('-password');
    res.status(200).json({
        success: true,
        count: users.length,
        data: users
    });
});

// @desc    Get all providers
// @route   GET /api/admin/providers
// @access  Private/Admin
exports.getProviders = asyncHandler(async (req, res, next) => {
    const providers = await Provider.find().select('-password');
    res.status(200).json({
        success: true,
        count: providers.length,
        data: providers
    });
});

// @desc    Get all admins
// @route   GET /api/admin/admins
// @access  Private/Admin
exports.getAdmins = asyncHandler(async (req, res, next) => {
    const admins = await Admin.find().select('-password');
    res.status(200).json({
        success: true,
        count: admins.length,
        data: admins
    });
});

// @desc    Get admin settings
// @route   GET /api/admin/settings
// @access  Public
exports.getSettings = asyncHandler(async (req, res, next) => {
    let settings = await AdminSettings.findOne();
    if (!settings) {
        settings = await AdminSettings.create({});
    }
    res.status(200).json({
        success: true,
        data: settings
    });
});

// @desc    Update admin settings
// @route   PUT /api/admin/settings
// @access  Private/Admin
exports.updateSettings = asyncHandler(async (req, res, next) => {
    let settings = await AdminSettings.findOne();
    if (!settings) {
        settings = await AdminSettings.create(req.body);
    } else {
        settings = await AdminSettings.findByIdAndUpdate(settings._id, req.body, {
            new: true,
            runValidators: true
        });
    }

    // Emit socket event for marquee update
    if (req.app.get('io')) {
        req.app.get('io').emit('settingsUpdated', settings);
    }

    res.status(200).json({
        success: true,
        data: settings
    });
});

// @desc    Create extra admin
// @route   POST /api/admin/create
// @access  Private/Admin
exports.createAdmin = asyncHandler(async (req, res, next) => {
    const { name, email, password, phone, permissions } = req.body;

    const admin = await Admin.create({
        name,
        email,
        password,
        phone,
        permissions
    });

    // Emit socket event for real-time list update
    if (req.app.get('io')) {
        req.app.get('io').emit('newAdmin', admin);
    }

    res.status(201).json({
        success: true,
        data: admin
    });
});

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
exports.deleteUser = asyncHandler(async (req, res, next) => {
    const user = await User.findById(req.params.id);
    if (!user) {
        // Fallback: check if it's a provider if the ID came from the wrong list
        const provider = await Provider.findById(req.params.id);
        if (provider) {
            await provider.deleteOne();
            return res.status(200).json({ success: true, message: 'Provider deleted (found in user list)' });
        }
        return next(new ErrorResponse('Account not found in any collection', 404));
    }

    const userId = user._id;
    await user.deleteOne();

    // Emit socket event for real-time removal
    if (req.app.get('io')) {
        req.app.get('io').emit(`accountDeleted_${userId}`, { message: 'Your account has been deleted by an administrator.' });
        req.app.get('io').emit('userDeleted', userId);
    }

    res.status(200).json({ success: true, message: 'User deleted successfully' });
});

// @desc    Update provider details
// @route   PUT /api/admin/providers/:id
// @access  Private/Admin
exports.updateProvider = asyncHandler(async (req, res, next) => {
    const provider = await Provider.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true
    });
    if (!provider) return next(new ErrorResponse('Provider not found', 404));

    // Emit socket event for real-time update
    if (req.app.get('io')) {
        req.app.get('io').emit(`profileUpdated_${provider._id}`, provider);
    }

    res.status(200).json({ success: true, data: provider });
});

// @desc    Delete provider
// @route   DELETE /api/admin/providers/:id
// @access  Private/Admin
exports.deleteProvider = asyncHandler(async (req, res, next) => {
    const provider = await Provider.findById(req.params.id);
    if (!provider) {
        // Fallback: check if it's a student/user
        const user = await User.findById(req.params.id);
        if (user) {
            await user.deleteOne();
            return res.status(200).json({ success: true, message: 'User deleted (found in provider list)' });
        }
        return next(new ErrorResponse('Account not found', 404));
    }

    const providerId = provider._id;
    await provider.deleteOne();

    // Emit socket event for real-time removal
    if (req.app.get('io')) {
        req.app.get('io').emit(`accountDeleted_${providerId}`, { message: 'Your account has been deleted by an administrator.' });
        req.app.get('io').emit('providerDeleted', providerId);
    }

    res.status(200).json({ success: true, message: 'Provider deleted successfully' });
});

// @desc    Verify or Reject provider
// @route   PUT /api/admin/providers/:id/verify
// @access  Private/Admin
exports.verifyProvider = asyncHandler(async (req, res, next) => {
    const { action } = req.body; // 'approve' or 'reject'
    console.log(`Verifying provider ${req.params.id} with action: ${action}`);

    const provider = await Provider.findById(req.params.id);
    if (!provider) {
        console.error('Provider not found');
        return next(new ErrorResponse('Provider not found', 404));
    }

    if (action === 'approve') {
        provider.isVerified = true;
        await provider.save();
        console.log('Provider approved successfully');

        // Emit socket event to the specific provider
        if (req.app.get('io')) {
            req.app.get('io').emit(`providerVerified_${provider._id}`, {
                isVerified: true,
                message: 'Your account has been approved! You can now post scholarships and view applications.'
            });
            // Broadcast to admin dashboard to refresh provider list
            req.app.get('io').emit('providerVerified', { providerId: provider._id });
            req.app.get('io').emit('statsUpdated');
        }

        await createAdminNotification(
            'Provider Approved',
            `${provider.name} has been verified as a scholarship provider.`,
            'success',
            null,
            req
        );

        res.status(200).json({ success: true, data: provider, message: 'Provider approved successfully' });
    } else if (action === 'reject') {
        const providerId = provider._id;
        await provider.deleteOne();
        console.log('Provider rejected and removed');

        // Emit socket event to the specific provider if他们还在连接
        if (req.app.get('io')) {
            req.app.get('io').emit(`providerRejected_${providerId}`, {
                message: 'Your application has been rejected and your account has been removed.'
            });
        }

        await createAdminNotification(
            'Provider Rejected',
            `The registration for ${providerId} was rejected.`,
            'warning',
            null,
            req
        );

        res.status(200).json({ success: true, data: {}, message: 'Provider rejected and removed' });
    } else {
        console.error('Invalid action provided');
        return next(new ErrorResponse('Invalid action. Use approve or reject.', 400));
    }
});

// @desc    Toggle block user
// @route   PUT /api/admin/users/:id/block
// @access  Private/Admin
exports.toggleBlockUser = asyncHandler(async (req, res, next) => {
    let user = await User.findById(req.params.id);
    if (!user) {
        // Fallback for role mismatch
        const provider = await Provider.findById(req.params.id);
        if (provider) {
            provider.isBlocked = !provider.isBlocked;
            await provider.save();
            return res.status(200).json({
                success: true,
                data: provider,
                message: `Provider ${provider.isBlocked ? 'blocked' : 'unblocked'} successfully`
            });
        }
        return next(new ErrorResponse('Account not found', 404));
    }

    user.isBlocked = !user.isBlocked;
    await user.save();

    // Emit socket events
    if (req.app.get('io')) {
        if (user.isBlocked) {
            req.app.get('io').emit(`accountBlocked_${user._id}`, { message: 'Your account has been blocked.' });
        } else {
            req.app.get('io').emit(`accountUnblocked_${user._id}`, { message: 'Your account has been unblocked.' });
        }
        // Broadcast to admin dashboard to refresh lists
        req.app.get('io').emit('accountBlocked', { userId: user._id, isBlocked: user.isBlocked, role: 'user' });
        req.app.get('io').emit('statsUpdated');
    }

    res.status(200).json({
        success: true,
        data: user,
        message: `User ${user.isBlocked ? 'blocked' : 'unblocked'} successfully`
    });
});

// @desc    Toggle block provider
// @route   PUT /api/admin/providers/:id/block
// @access  Private/Admin
exports.toggleBlockProvider = asyncHandler(async (req, res, next) => {
    let provider = await Provider.findById(req.params.id);
    if (!provider) {
        // Fallback for role mismatch
        const user = await User.findById(req.params.id);
        if (user) {
            user.isBlocked = !user.isBlocked;
            await user.save();
            return res.status(200).json({
                success: true,
                data: user,
                message: `User ${user.isBlocked ? 'blocked' : 'unblocked'} successfully`
            });
        }
        return next(new ErrorResponse('Provider not found', 404));
    }

    provider.isBlocked = !provider.isBlocked;
    await provider.save();

    // Emit socket events
    if (req.app.get('io')) {
        if (provider.isBlocked) {
            req.app.get('io').emit(`accountBlocked_${provider._id}`, { message: 'Your account has been blocked.' });
        } else {
            req.app.get('io').emit(`accountUnblocked_${provider._id}`, { message: 'Your account has been unblocked.' });
        }
        // Broadcast to admin dashboard to refresh lists
        req.app.get('io').emit('accountBlocked', { userId: provider._id, isBlocked: provider.isBlocked, role: 'provider' });
        req.app.get('io').emit('statsUpdated');
    }

    res.status(200).json({
        success: true,
        data: provider,
        message: `Provider ${provider.isBlocked ? 'blocked' : 'unblocked'} successfully`
    });
});

// @desc    Get recent activities
// @route   GET /api/admin/recent-activity
// @access  Private/Admin
exports.getRecentActivity = asyncHandler(async (req, res, next) => {
    // Fetch recent users
    const recentUsers = await User.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select('name createdAt role');

    // Fetch recent providers
    const recentProviders = await Provider.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select('name createdAt role');

    // Fetch recent scholarships
    const recentScholarships = await Scholarship.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select('title createdAt providerName');

    // Fetch recent applications
    const recentApplications = await Application.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .populate('user', 'name')
        .populate('scholarship', 'title');

    // Combine and sort activities
    const activities = [
        ...recentUsers.map(u => ({
            type: 'user',
            title: 'New User Registered',
            desc: `${u.name} joined the platform.`,
            time: u.createdAt,
            icon: 'user-plus',
            color: '#4caf50',
            status: 'Active'
        })),
        ...recentProviders.map(p => ({
            type: 'provider',
            title: 'New Provider Registered',
            desc: `${p.name} joined as a provider.`,
            time: p.createdAt,
            icon: 'shield',
            color: '#2196f3',
            status: 'Pending'
        })),
        ...recentScholarships.map(s => ({
            type: 'scholarship',
            title: 'Scholarship Posted',
            desc: `${s.title} by ${s.providerName}.`,
            time: s.createdAt,
            icon: 'upload',
            color: '#9c27b0',
            status: 'New'
        })),
        ...recentApplications.map(a => ({
            type: 'application',
            title: 'Application Submitted',
            desc: `${a.user?.name || 'A student'} applied for ${a.scholarship?.title || 'a scholarship'}.`,
            time: a.createdAt,
            icon: 'edit',
            color: '#ff9800',
            status: 'Review'
        }))
    ]
        .sort((a, b) => new Date(b.time) - new Date(a.time))
        .slice(0, 10);

    res.status(200).json({
        success: true,
        data: activities
    });
});

// @desc    Delete admin
// @route   DELETE /api/admin/admins/:id
// @access  Private/Admin
exports.deleteAdmin = asyncHandler(async (req, res, next) => {
    if (req.params.id === req.user.id) {
        return next(new ErrorResponse('Cannot delete yourself', 400));
    }

    const admin = await Admin.findById(req.params.id);
    if (!admin) return next(new ErrorResponse('Admin not found', 404));

    await admin.deleteOne();

    // Emit socket event for real-time removal
    if (req.app.get('io')) {
        req.app.get('io').emit('adminDeleted', req.params.id);
    }

    res.status(200).json({ success: true, data: {} });
});

// @desc    Get all announcements
// @route   GET /api/admin/announcements
// @access  Private/Admin
exports.getAnnouncements = asyncHandler(async (req, res, next) => {
    const settings = await AdminSettings.findOne();
    const announcements = settings ? settings.latestAnnouncements : [];
    res.status(200).json({
        success: true,
        data: announcements
    });
});

// @desc    Post new announcement
// @route   POST /api/admin/announcements
// @access  Private/Admin
exports.postAnnouncement = asyncHandler(async (req, res, next) => {
    const { title, content, importance } = req.body;
    let settings = await AdminSettings.findOne();
    if (!settings) {
        settings = await AdminSettings.create({});
    }

    const newAnnouncement = {
        title,
        content,
        author: 'admin',
        date: new Date()
    };

    settings.latestAnnouncements.unshift(newAnnouncement);
    // Keep only latest 10
    if (settings.latestAnnouncements.length > 10) {
        settings.latestAnnouncements = settings.latestAnnouncements.slice(0, 10);
    }

    await settings.save();

    // Emit socket event
    if (req.app.get('io')) {
        req.app.get('io').emit('settingsUpdated', settings);
    }

    res.status(201).json({
        success: true,
        data: newAnnouncement
    });
});

// @desc    Broadcast notification to all users and providers
// @route   POST /api/admin/broadcast
// @access  Private/Admin
exports.broadcastNotification = asyncHandler(async (req, res, next) => {
    const { message, title, type } = req.body;

    if (!message) {
        return next(new ErrorResponse('Please provide a message', 400));
    }

    const notification = await Notification.create({
        title: title || 'Admin (yuvaranilingam)',
        message,
        type: type || 'info',
        recipient: null // null indicates broadcast to all
    });

    // Emit socket event to all connected clients
    if (req.app.get('io')) {
        req.app.get('io').emit('adminBroadcast', {
            title: title || 'Admin (yuvaranilingam)',
            message: message,
            type: type || 'info',
            createdAt: notification.createdAt
        });

        // Also emit a general notification event that clients might be listening for
        req.app.get('io').emit('newNotification', notification);
    }

    res.status(201).json({
        success: true,
        data: notification
    });
});

// @desc    Get all admin notifications
// @route   GET /api/admin/notifications
// @access  Private/Admin
exports.getNotifications = asyncHandler(async (req, res, next) => {
    const notifications = await Notification.find().sort({ createdAt: -1 }).limit(50);
    res.status(200).json({
        success: true,
        data: notifications
    });
});

// @desc    Clear all admin notifications
exports.clearNotifications = asyncHandler(async (req, res, next) => {
    await Notification.deleteMany();
    res.status(200).json({
        success: true,
        data: []
    });
});

// @desc    Get full user details for admin
// @route   GET /api/admin/users/:id/details
// @access  Private/Admin
exports.getUserDetails = asyncHandler(async (req, res, next) => {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
        return next(new ErrorResponse('User not found', 404));
    }

    // Get applications for this user
    const applications = await Application.find({ user: user._id })
        .populate('scholarship', 'title amount category');

    res.status(200).json({
        success: true,
        data: {
            user,
            applications
        }
    });
});
