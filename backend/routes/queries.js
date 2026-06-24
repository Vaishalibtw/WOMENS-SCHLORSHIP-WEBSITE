const express = require('express');
const router = express.Router();
const Query = require('../models/Query');
const { protect } = require('../middleware/auth');
const { getModelNameByRole } = require('../utils/modelHelper');

// @route   POST /api/queries
// @desc    Create a new support query (User/Provider to Admin/Provider)
router.post('/', protect, async (req, res) => {
    try {
        const { subject, message, recipientId, recipientRole } = req.body;

        const newQuery = new Query({
            sender: req.user.id,
            senderRole: getModelNameByRole(req.user.role),
            recipient: recipientId || null, // If null, it's for global admin
            recipientRole: recipientRole || 'Admin',
            subject,
            message
        });

        const savedQuery = await newQuery.save();
        const populatedQuery = await Query.findById(savedQuery._id)
            .populate('sender', 'name firstName lastName email profilePicture role')
            .populate('recipient', 'name firstName lastName email role');

        // Emit socket event for real-time notification
        const io = req.app.get('io');

        if (populatedQuery.recipientRole === 'Admin') {
            io.emit('newQuery', populatedQuery); // All admins
        } else if (populatedQuery.recipient) {
            // Specific recipient (Provider or User)
            io.emit(`newQuery:${populatedQuery.recipient}`, populatedQuery);
        }

        res.status(201).json({ success: true, data: populatedQuery });
    } catch (err) {
        console.error('Error creating query:', err);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
});

// @route   GET /api/queries
// @desc    Get all queries for the current user (either as sender or recipient)
router.get('/', protect, async (req, res, next) => {
    try {
        let filter = {};
        const role = req.user.role?.toLowerCase();

        if (role === 'admin') {
            // Admins see all platform queries for management
            filter = {};
        } else {
            // Users and Providers see queries where they are sender OR recipient
            filter = {
                $or: [
                    { sender: req.user.id },
                    { recipient: req.user.id }
                ]
            };
        }

        const queries = await Query.find(filter)
            .populate('sender', 'name firstName lastName email profilePicture role')
            .populate('recipient', 'name firstName lastName email profilePicture role')
            .populate('replies.sender', 'name firstName lastName role profilePicture')
            .sort({ createdAt: -1 });

        res.json({ success: true, data: queries });
    } catch (err) {
        console.error('Error fetching queries:', err);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
});

// @route   POST /api/queries/:id/reply
// @desc    Reply to a query
router.post('/:id/reply', protect, async (req, res) => {
    try {
        const query = await Query.findById(req.params.id);
        if (!query) {
            return res.status(404).json({ success: false, message: 'Query not found' });
        }

        const reply = {
            sender: req.user.id,
            senderRole: getModelNameByRole(req.user.role),
            senderName: req.user.name || `${req.user.firstName || ''} ${req.user.lastName || ''}`.trim(),
            message: req.body.message,
            timestamp: new Date()
        };

        query.replies.push(reply);
        query.status = 'responded';
        await query.save();

        const updatedQuery = await Query.findById(req.params.id)
            .populate('sender', 'name firstName lastName email profilePicture')
            .populate('recipient', 'name firstName lastName email profilePicture')
            .populate('replies.sender', 'name firstName lastName role profilePicture');

        // Emit socket events
        const io = req.app.get('io');

        // 1. Notify the original sender
        io.emit(`queryReply:${query.sender}`, updatedQuery);

        // 2. Notify the recipient if they aren't the one replying
        if (query.recipient && String(query.recipient) !== String(req.user.id)) {
            io.emit(`queryReply:${query.recipient}`, updatedQuery);
        }

        // 3. Special event for admins if involved
        if (query.recipientRole === 'Admin' || query.senderRole === 'Admin') {
            io.emit('adminQueryReply', updatedQuery);
        }

        res.json({ success: true, data: updatedQuery });
    } catch (err) {
        console.error('Error replying to query:', err);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
});

module.exports = router;
