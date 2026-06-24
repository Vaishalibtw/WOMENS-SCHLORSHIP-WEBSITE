const Application = require('../models/Application');
const Scholarship = require('../models/Scholarship');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');
const { createAdminNotification } = require('../utils/notificationHelper');

// @desc    Submit application
// @route   POST /api/applications/submit
// @access  Private/User
exports.submitApplication = asyncHandler(async (req, res, next) => {
    const {
        scholarshipId,
        documents,
        additionalInfo,
        personalDetails,
        educationDetails,
        bankDetails,
        familyDetails,
        passportPhoto,
        scholarshipData
    } = req.body;

    // Check if scholarship exists
    const scholarship = await Scholarship.findById(scholarshipId);
    if (!scholarship) {
        return next(new ErrorResponse('Scholarship not found', 404));
    }

    // Check if user already applied
    const existing = await Application.findOne({ user: req.user.id, scholarship: scholarshipId });

    if (existing) {
        // Rejected applications: permanently blocked from re-applying
        if (existing.status === 'rejected') {
            return next(new ErrorResponse('Your application for this scholarship was rejected. You cannot re-apply.', 400));
        }

        // Approved or shortlisted: cannot apply again
        if (existing.status === 'awarded' || existing.status === 'shortlisted') {
            return next(new ErrorResponse('You have already applied for this scholarship and your application is ' + existing.status + '.', 400));
        }

        // Already applied (pending review): block duplicate
        if (existing.status === 'applied') {
            return next(new ErrorResponse('You have already applied for this scholarship. Your application is under review.', 400));
        }

        // Issue status: allow re-submission (update the existing application)
        if (existing.status === 'issue') {
            existing.documents = documents;
            existing.additionalInfo = additionalInfo;
            existing.personalDetails = personalDetails;
            existing.educationDetails = educationDetails;
            existing.bankDetails = bankDetails;
            existing.familyDetails = familyDetails;
            existing.passportPhoto = passportPhoto;
            existing.scholarshipData = scholarshipData;
            existing.status = 'applied'; // Reset status to applied for re-review
            existing.isResubmission = true; // Mark as resubmission
            existing.issueMessage = undefined; // Clear issue message on resubmission
            existing.submissionDate = Date.now(); // Update submission date
            await existing.save();

            const populatedApp = await Application.findById(existing._id)
                .populate('user', 'name email')
                .populate({
                    path: 'scholarship',
                    select: 'title provider providerRole providerName amount deadline',
                    populate: {
                        path: 'provider',
                        select: 'name email'
                    }
                });

            // Emit socket events for update
            if (req.app.get('io') && scholarship.provider) {
                req.app.get('io').emit(`newApplication_${scholarship.provider}`, populatedApp);
                req.app.get('io').emit('newApplication', populatedApp);
                req.app.get('io').emit('applicationUpdate', populatedApp);
            }

            return res.status(200).json({
                success: true,
                data: populatedApp,
                message: 'Application updated and re-submitted successfully'
            });
        }
    }

    const application = await Application.create({
        user: req.user.id,
        userModel: req.user.role === 'admin' ? 'Admin' : req.user.role === 'provider' ? 'Provider' : 'User',
        scholarship: scholarshipId,
        documents,
        additionalInfo,
        personalDetails,
        educationDetails,
        bankDetails,
        familyDetails,
        passportPhoto,
        scholarshipData
    });

    const populatedApp = await Application.findById(application._id)
        .populate('user', 'name email')
        .populate({
            path: 'scholarship',
            select: 'title provider providerRole providerName amount deadline',
            populate: {
                path: 'provider',
                select: 'name email'
            }
        });

    // Emit socket event to provider
    if (req.app.get('io') && scholarship.provider) {
        req.app.get('io').emit(`newApplication_${scholarship.provider}`, populatedApp);
        req.app.get('io').emit('newApplication', populatedApp); // Generic for admin
    }

    // Create admin notification
    await createAdminNotification(
        'New Application Submitted',
        `${populatedApp.user?.name || 'A student'} applied for ${populatedApp.scholarship?.title || 'a scholarship'}.`,
        'info',
        null,
        req
    );

    res.status(201).json({
        success: true,
        data: application
    });
});

// @desc    Get applications for provider
// @route   GET /api/applications/provider
// @access  Private/Provider
exports.getProviderApplications = asyncHandler(async (req, res, next) => {
    // Check if provider is verified
    if (!req.user.isVerified) {
        return res.status(200).json({
            success: true,
            count: 0,
            data: [],
            message: 'Account pending verification'
        });
    }

    const scholarships = await Scholarship.find({ provider: req.user._id });
    const scholarshipIds = scholarships.map(s => s._id);

    const applications = await Application.find({ scholarship: { $in: scholarshipIds } })
        .populate('user', 'name email profile phone')
        .populate({
            path: 'scholarship',
            select: 'title amount provider providerRole',
            populate: {
                path: 'provider',
                select: 'name'
            }
        });

    res.status(200).json({
        success: true,
        count: applications.length,
        data: applications
    });
});

// @desc    Update application status
// @route   PUT /api/applications/:id/status
// @access  Private/Provider
exports.updateApplicationStatus = asyncHandler(async (req, res, next) => {
    const { status } = req.body;

    let application = await Application.findById(req.params.id).populate('scholarship');
    if (!application) {
        return next(new ErrorResponse('Application not found', 404));
    }

    // Check if provider owns the scholarship
    if (application.scholarship.provider.toString() !== req.user.id.toString()) {
        return next(new ErrorResponse('Not authorized to update this application', 403));
    }

    application.status = status;
    if (status === 'issue') {
        application.issueMessage = req.body.issueMessage || req.body.message || '';
        // Don't clear isResubmission here - it was already reviewed
    } else {
        application.issueMessage = undefined;
        // Clear resubmission flag once provider acts on it (final decision)
        application.isResubmission = false;
    }
    await application.save();

    // Populate user details for socket and email
    const populatedApplication = await Application.findById(application._id)
        .populate('user', 'name email')
        .populate({
            path: 'scholarship',
            select: 'title provider providerRole providerName amount deadline',
            populate: {
                path: 'provider',
                select: 'name'
            }
        });

    // Emit socket event to user
    if (req.app.get('io')) {
        const io = req.app.get('io');
        const userId = application.user.toString();

        console.log(`Emitting applicationStatusUpdate to user: ${userId}`);

        // 1. Specific room for the user
        io.to(userId).emit('applicationStatusUpdate', {
            applicationId: application._id,
            status,
            scholarshipTitle: application.scholarship.title
        });

        // 2. Legacy event for compatibility
        io.emit(`applicationStatusUpdate_${userId}`, {
            applicationId: application._id,
            status,
            scholarshipTitle: application.scholarship.title
        });

        // 3. Generic update for everyone listening (like admin and providers)
        io.emit('applicationUpdate', populatedApplication);

        // 4. Update stats for all admins
        io.emit('statsUpdated');
    }

    // Create a notification record for the user
    try {
        const Notification = require('../models/Notification');
        const displayStatus = status === 'awarded' ? 'Approved' :
            status === 'issue' ? 'Requirement Issue' :
                status.charAt(0).toUpperCase() + status.slice(1);

        let message = `Your application for "${application.scholarship.title}" has been updated to: ${displayStatus}.`;
        if (status === 'issue' && req.body.issueMessage) {
            message += ` Reason: ${req.body.issueMessage}`;
        }

        await Notification.create({
            title: 'Scholarship Status Updated',
            message: message,
            type: status === 'awarded' ? 'success' : status === 'rejected' ? 'warning' : status === 'issue' ? 'error' : 'info',
            recipient: application.user
        });

        // Emit new notification event
        if (req.app.get('io')) {
            const notifMsg = status === 'issue' ?
                `Your application for "${application.scholarship.title}" has an issue: ${req.body.issueMessage || 'Please check details.'}` :
                `Your application for "${application.scholarship.title}" has been updated to: ${displayStatus}.`;

            req.app.get('io').emit(`newNotification_${application.user}`, {
                title: 'Scholarship Status Updated',
                message: notifMsg
            });
        }
    } catch (notifError) {
        console.error('Failed to create user notification:', notifError);
    }

    // Send email notification to user
    if (populatedApplication.user.email && (status === 'shortlisted' || status === 'awarded' || status === 'rejected')) {
        try {
            const { sendScholarshipStatusEmail } = require('../utils/emailService');
            const displayStatusForEmail = status === 'awarded' ? 'Approved' : status.charAt(0).toUpperCase() + status.slice(1);
            await sendScholarshipStatusEmail(
                populatedApplication.user.email,
                populatedApplication.user.name,
                populatedApplication.scholarship.title,
                displayStatusForEmail,
                req.user.name
            );
        } catch (emailError) {
            console.error('Email notification failed:', emailError);
        }
    }

    res.status(200).json({
        success: true,
        data: application
    });
});

// @desc    Get user's applications
// @route   GET /api/applications/my
// @access  Private/User
exports.getMyApplications = asyncHandler(async (req, res, next) => {
    const applications = await Application.find({ user: req.user._id })
        .populate({
            path: 'scholarship',
            select: 'title providerName providerRole amount deadline',
            populate: {
                path: 'provider',
                select: 'name'
            }
        });

    res.status(200).json({
        success: true,
        count: applications.length,
        data: applications
    });
});

// @desc    Clear all user's applications (history)
// @route   DELETE /api/applications/clear-history
// @access  Private/User
exports.clearMyApplications = asyncHandler(async (req, res, next) => {
    const result = await Application.deleteMany({ user: req.user._id });

    res.status(200).json({
        success: true,
        message: `Cleared ${result.deletedCount} application(s) from history`,
        deletedCount: result.deletedCount
    });
});

// @desc    Delete application
// @route   DELETE /api/applications/:id
// @access  Private/User
exports.deleteApplication = asyncHandler(async (req, res, next) => {
    const application = await Application.findById(req.params.id);

    if (!application) {
        return next(new ErrorResponse('Application not found', 404));
    }

    // Check if user owns the application
    if (application.user.toString() !== req.user.id.toString()) {
        return next(new ErrorResponse('Not authorized to delete this application', 403));
    }

    await application.deleteOne();

    res.status(200).json({
        success: true,
        message: 'Application removed successfully'
    });
});

// @desc    Get applications for a specific scholarship (Admin)
// @route   GET /api/applications/scholarship/:scholarshipId
// @access  Private/Admin
exports.getScholarshipApplications = asyncHandler(async (req, res, next) => {
    const applications = await Application.find({ scholarship: req.params.scholarshipId })
        .populate('user', 'name email phone profile')
        .sort({ submissionDate: -1 });

    res.status(200).json({
        success: true,
        count: applications.length,
        data: applications
    });
});

