const jwt = require('jsonwebtoken');
const ErrorResponse = require('../utils/errorResponse');
const User = require('../models/User');
const Provider = require('../models/Provider');
const Admin = require('../models/Admin');

// Protect routes
exports.protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    // Set token from Bearer token in header
    token = req.headers.authorization.split(' ')[1];
  }
  // Set token from cookie
  else if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  }

  // Make sure token exists
  if (!token) {
    return next(new ErrorResponse('Not authorized to access this route', 401));
  }

  try {
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log('--- Auth Debug ---');
    console.log('Decoded Token:', JSON.stringify(decoded));
    console.log('Route Path:', req.path);
    console.log('------------------');

    // Find user in the appropriate collection based on role
    let account;
    const tokenRole = decoded.role ? decoded.role.toLowerCase() : '';

    // Primary search based on token role
    try {
      if (tokenRole === 'admin') {
        account = await Admin.findById(decoded.id);
        if (account) account.role = 'admin';
      } else if (tokenRole === 'provider') {
        account = await Provider.findById(decoded.id);
        if (account) account.role = 'provider';
      } else if (tokenRole === 'user') {
        account = await User.findById(decoded.id);
        if (account) account.role = 'user';
      }
    } catch (e) {
      console.log(`Primary lookup error for ID ${decoded.id}: ${e.message}`);
    }

    // Fallback: search all collections if primary lookup fails
    // This handles scenarios where the token role might be wrong or missing
    if (!account) {
      console.log(`Fallback search for ID: ${decoded.id} (Token role was: ${tokenRole})`);

      // Order of precedence: Admin -> Provider -> User
      try {
        account = await Admin.findById(decoded.id);
        if (account) account.role = 'admin';
      } catch (e) { }

      if (!account) {
        try {
          account = await Provider.findById(decoded.id);
          if (account) account.role = 'provider';
        } catch (e) { }
      }

      if (!account) {
        try {
          account = await User.findById(decoded.id);
          if (account) account.role = 'user';
        } catch (e) { }
      }
    }

    if (!account) {
      return next(new ErrorResponse('Account not found', 404));
    }

    if (account.isBlocked) {
      return next(new ErrorResponse('Your account has been blocked by an administrator.', 403));
    }

    req.user = account;

    // Determine the actual role based on the collection it was found in
    let actualRole = 'user';
    const modelName = account.constructor.modelName;

    if (modelName === 'Admin') actualRole = 'admin';
    else if (modelName === 'Provider') actualRole = 'provider';
    else actualRole = 'user';

    // Force the role on req.user to ensure authorization middleware sees the correct role.
    // This overrides any 'role' field in the document which might be incorrect due to old data.
    req.user.role = actualRole;

    // Log the final resolved identity for debugging
    console.log(`Auth resolved: ID ${req.user.id}, Role: ${req.user.role}, Collection: ${modelName}`);

    next();
  } catch (err) {
    console.error('JWT Verification Error:', err.message);
    return next(new ErrorResponse('Session expired or invalid. Please log in again.', 401));
  }
};

// Grant access to specific roles
exports.authorize = (...roles) => {
  return (req, res, next) => {
    console.log(`Authorizing access for role: ${req.user.role}. Required roles: [${roles}]`);
    const userRole = req.user.role ? req.user.role.toLowerCase() : '';
    const authorizedRoles = roles.map(r => r.toLowerCase());

    if (!authorizedRoles.includes(userRole)) {
      console.error(`Authorization failed: User role ${req.user.role} not in [${roles}]`);
      return next(
        new ErrorResponse(
          `User role ${req.user.role} is not authorized to access this route`,
          403
        )
      );
    }
    next();
  };
};
