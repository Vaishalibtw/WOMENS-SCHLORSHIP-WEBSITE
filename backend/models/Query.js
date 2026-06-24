const mongoose = require('mongoose');

const querySchema = new mongoose.Schema({
    sender: {
        type: mongoose.Schema.Types.ObjectId,
        refPath: 'senderRole',
        required: true
    },
    senderRole: {
        type: String,
        enum: ['User', 'Provider', 'Admin'],
        required: true
    },
    recipient: {
        type: mongoose.Schema.Types.ObjectId,
        refPath: 'recipientRole',
        required: false // Optional for system-wide queries or if default is Admin
    },
    recipientRole: {
        type: String,
        enum: ['User', 'Provider', 'Admin'],
        default: 'Admin'
    },
    subject: {
        type: String,
        required: true,
        trim: true
    },
    message: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ['open', 'responded', 'closed'],
        default: 'open'
    },
    replies: [{
        sender: {
            type: mongoose.Schema.Types.ObjectId,
            refPath: 'replies.senderRole'
        },
        senderRole: {
            type: String,
            enum: ['User', 'Provider', 'Admin']
        },
        senderName: String,
        message: String,
        timestamp: {
            type: Date,
            default: Date.now
        }
    }],
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Query', querySchema);
