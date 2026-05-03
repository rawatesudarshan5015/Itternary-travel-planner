/**
 * Authentication Controller
 * Path: controllers/authController.js
 * Handles auth endpoints
 */

const AuthService = require('../services/authService');
const { AppError } = require('../utils/errorHandler');

class AuthController {
  /**
   * POST /api/auth/google-signin
   * Handle Google OAuth sign-in callback from NextAuth
   */
  static async handleGoogleSignIn(req, res, next) {
    try {
      const { email, name, image, googleId } = req.body;

      // Call service to handle sign-in
      const { success, user, token } = await AuthService.handleGoogleSignIn({
        email,
        name,
        googleId,
        image,
      });

      res.status(200).json({
        success,
        data: {
          user,
          token,
          expiresIn: '30d',
        },
        error: null,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/auth/me
   * Get current user profile (requires authentication)
   */
  static async getCurrentUser(req, res, next) {
    try {
      if (!req.user) {
        throw new AppError('Not authenticated', 401, 'NOT_AUTHENTICATED');
      }

      const user = await AuthService.getUserById(req.user.id);

      res.status(200).json({
        success: true,
        data: user,
        error: null,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PUT /api/auth/profile
   * Update user profile (requires authentication)
   */
  static async updateProfile(req, res, next) {
    try {
      if (!req.user) {
        throw new AppError('Not authenticated', 401, 'NOT_AUTHENTICATED');
      }

      const user = await AuthService.updateUserProfile(req.user.id, req.body);

      res.status(200).json({
        success: true,
        data: user,
        error: null,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/auth/verify-token
   * Verify JWT token validity
   */
  static async verifyToken(req, res, next) {
    try {
      const token = req.headers.authorization?.split(' ')[1];

      if (!token) {
        throw new AppError('No token provided', 401, 'NO_TOKEN');
      }

      const decoded = AuthService.verifyToken(token);

      res.status(200).json({
        success: true,
        data: {
          valid: true,
          user: decoded,
        },
        error: null,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = AuthController;
