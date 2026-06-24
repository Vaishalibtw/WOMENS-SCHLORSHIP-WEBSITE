const User = require('../models/User');
const Provider = require('../models/Provider');
const Admin = require('../models/Admin');

/**
 * Get the Mongoose model based on the user role
 * @param {string} role - The user role ('user', 'provider', 'admin')
 * @returns {Mongoose.Model}
 */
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

/**
 * Get the Model name string for Mongoose refPath
 * @param {string} role - The user role
 * @returns {string} - 'Admin', 'Provider', or 'User'
 */
const getModelNameByRole = (role) => {
    const r = role ? role.toLowerCase() : '';
    switch (r) {
        case 'admin':
            return 'Admin';
        case 'provider':
            return 'Provider';
        case 'user':
        default:
            return 'User';
    }
};

module.exports = {
    getModelByRole,
    getModelNameByRole
};
