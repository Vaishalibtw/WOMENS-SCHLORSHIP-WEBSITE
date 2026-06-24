const mongoose = require('mongoose');

const adminSettingsSchema = new mongoose.Schema({
    marqueeText: {
        type: String,
        default: 'Welcome to Women Scholarship Finder - Find and apply for the best scholarships available for women across the globe.'
    },
    displayFields: {
        type: Map,
        of: Boolean,
        default: {
            'email': true,
            'phone': true,
            'role': true,
            'registered': true
        }
    },
    latestAnnouncements: [{
        title: String,
        content: String,
        date: { type: Date, default: Date.now },
        author: String // admin or provider
    }],
    announcements: {
        type: [String],
        default: []
    },
    aboutUs: {
        title: { type: String, default: 'About Us' },
        description: { type: String, default: 'A platform dedicated to helping women discover and track scholarships from trusted providers.' },
        vision: { type: String, default: 'Empower every woman to access quality education by simplifying scholarship discovery and applications.' },
        mission: { type: String, default: 'Provide verified, inclusive, and up-to-date scholarship listings with tools for saving and tracking.' }
    },
    contactInfo: {
        address: { type: String, default: '#1232, 15th Street, Poombukar Nagar, Kolathur, Chennai-600099, Tamil Nadu, India' },
        phone: { type: String, default: '+91 9884600206' },
        email: { type: String, default: 'lingamspecialschool@gmail.com' },
        googleMapsUrl: { type: String, default: 'https://www.google.com/maps?q=13.0827,80.2707' },
        faqs: [{
            question: String,
            answer: String
        }],
        adminProfiles: [{
            name: String,
            role: String,
            image: String
        }]
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('AdminSettings', adminSettingsSchema);
