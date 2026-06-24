const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { protect } = require('../middleware/auth');
const { getModelByRole } = require('../utils/modelHelper');

// Multer storage configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + '-' + file.originalname);
    }
});

const upload = multer({ storage });

// @desc    Upload document
// @route   POST /api/scholarships/upload
// @access  Private
router.post('/upload', protect, upload.single('document'), async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ success: false, error: 'Please upload a file' });
    }

    try {
        const Model = getModelByRole(req.user.role);
        const account = await Model.findById(req.user.id);

        if (!account) {
            return res.status(404).json({ success: false, error: 'Account not found' });
        }

        // Limit check only for regular users - Increased to 20
        if (req.user.role === 'user' && account.profile?.documents?.length >= 20) {
            return res.status(400).json({ success: false, error: 'Maximum 20 documents limit reached. Please remove old documents from your profile.' });
        }

        console.log('File upload request received for role:', req.user.role, 'ID:', req.user.id);
        const newDocument = {
            name: req.body.name || req.file.originalname,
            url: `/uploads/${req.file.filename}`,
            type: req.file.mimetype,
            uploadedAt: Date.now()
        };

        // Determine which field to push to based on role
        let updateQuery = {};
        if (req.user.role === 'provider') {
            updateQuery = { $push: { verificationDocuments: newDocument } };
        } else {
            // Both users and admins use profile.documents field structure for now
            updateQuery = { $push: { 'profile.documents': newDocument } };
        }

        const updatedAccount = await Model.findByIdAndUpdate(
            req.user.id,
            updateQuery,
            {
                new: true,
                runValidators: false,
                strict: false
            }
        );

        if (!updatedAccount) {
            return res.status(404).json({ success: false, error: 'Account not found during association' });
        }

        console.log('File successfully associated with account:', req.user.id);

        res.status(200).json({
            success: true,
            message: 'File uploaded successfully',
            document: newDocument,
            file: req.file
        });
    } catch (err) {
        console.error('SERVER UPLOAD ERROR:', err);
        res.status(500).json({
            success: false,
            error: 'Server Error during upload',
            details: err.message
        });
    }
});

module.exports = router;
