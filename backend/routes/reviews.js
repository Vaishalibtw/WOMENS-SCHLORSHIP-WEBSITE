const express = require('express');
const router = express.Router();
const Review = require('../models/Review');
const { protect } = require('../middleware/auth');

// @route   GET api/reviews
// @desc    Get all reviews
// @access  Public
router.get('/', async (req, res) => {
    try {
        const reviews = await Review.find()
            .populate('user', 'firstName lastName')
            .sort({ createdAt: -1 })
            .limit(10);
        res.json({ success: true, data: reviews });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   POST api/reviews
// @desc    Add a review
// @access  Private
router.post('/', protect, async (req, res) => {
    try {
        const { message, rating, scholarshipId } = req.body;

        const newReview = new Review({
            user: req.user.id,
            scholarship: scholarshipId,
            message,
            rating: rating || 5
        });

        const review = await newReview.save();
        const populatedReview = await Review.findById(review._id).populate('user', 'firstName lastName');

        // Emit socket event for real-time updates
        const io = req.app.get('io');
        io.emit('newReview', populatedReview);

        res.json({ success: true, data: populatedReview });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
