/**
 * Authentication Middleware
 * Path: middleware/authMiddleware.js
 * Handles JWT token verification and user authentication
 */

const logger = require('../utils/logger');
const { AppError } = require('../utils/errorHandler');
const AuthService = require('../services/authService');

/**
 * Authenticate middleware
 * Verifies JWT token and attaches user to request
 * Throws 401 if no valid token
 */
const authenticate = (req, res, next) => {
  try {
    // Get token from Authorization header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('No token provided', 401, 'NO_TOKEN');
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix

    // Verify token
    const decoded = AuthService.verifyToken(token);

    // Attach user info to request
    req.user = {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role,
    };

    logger.info('User authenticated', {
      userId: req.user.id,
      path: req.path,
    });

    next();
  } catch (error) {
    if (error instanceof AppError) {
      next(error);
    } else {
      next(new AppError('Invalid token', 401, 'INVALID_TOKEN'));
    }
  }
};

/**
 * Authorize middleware
 * Checks if user has required role
 * Usage: app.use(authMiddleware.authorize('admin', 'moderator'))
 */
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError('Not authenticated', 401, 'NOT_AUTHENTICATED'));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(new AppError('Insufficient permissions', 403, 'FORBIDDEN'));
    }

    next();
  };
};

/**
 * Optional authentication middleware
 * Verifies token if provided, but doesn't fail if Missing
 */
const optionalAuth = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      const decoded = AuthService.verifyToken(token);

      req.user = {
        id: decoded.id,
        email: decoded.email,
        role: decoded.role,
      };
    }

    next();
  } catch (error) {
    // Silently fail - optional auth
    next();
  }
};

module.exports = {
  authenticate,
  authorize,
  optionalAuth,
};
