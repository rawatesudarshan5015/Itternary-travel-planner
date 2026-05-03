/**
 * Authentication Service
 * Path: services/authService.js
 * Handles user creation, authentication, token generation
 */

const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { AppError, ValidationError } = require('../utils/errorHandler');
const { JWT_CONFIG } = require('../utils/constants');

class AuthService {
  /**
   * Create or update user from Google OAuth
   * @param {Object} googleData - Data from Google OAuth
   * @param {string} googleData.email - User email
   * @param {string} googleData.name - User name
   * @param {string} googleData.googleId - Google ID
   * @param {string} googleData.image - User avatar URL
   * @returns {Object} - { user, token }
   */
  static async handleGoogleSignIn(googleData) {
    try {
      const { email, name, googleId, image } = googleData;

      // Validate required fields
      if (!email || !name || !googleId) {
        throw new ValidationError('Missing required Google OAuth data', {
          details: {
            email: !email ? 'Email is required' : null,
            name: !name ? 'Name is required' : null,
            googleId: !googleId ? 'Google ID is required' : null,
          },
        });
      }

      // Find or create user
      let user = await User.findOne({ email }).select('+password');

      if (user) {
        // Update existing user
        user.googleId = googleId;
        user.name = name;
        if (image) {
          user.avatar = image;
        }
        user.lastLogin = new Date();
        user.loginCount += 1;
      } else {
        // Create new user
        user = new User({
          email,
          name,
          googleId,
          avatar: image || null,
          isVerified: true, // Google users are auto-verified
          lastLogin: new Date(),
          loginCount: 1,
        });
      }

      await user.save();

      // Generate JWT token
      const token = this.generateToken(user);

      // Return user and token (excluding password)
      const userObject = user.toObject();
      delete userObject.password;

      return {
        success: true,
        user: userObject,
        token,
      };
    } catch (error) {
      console.error('Google sign-in error details:', error.message, error.stack);
      if (error instanceof ValidationError || error instanceof AppError) {
        throw error;
      }
      throw new AppError('Google sign-in failed', 500, 'AUTH_ERROR', {
        originalError: error.message,
      });
    }
  }

  /**
   * Generate JWT token
   * @param {Object} user - User document
   * @returns {string} - JWT token
   */
  static generateToken(user) {
    return jwt.sign(
      {
        id: user._id,
        email: user.email,
        role: user.role,
      },
      process.env.JWT_SECRET || 'your-secret-key-change-in-production',
      {
        expiresIn: JWT_CONFIG.EXPIRY || '7d',
        issuer: 'itinerary-api',
        audience: 'itinerary-app',
      }
    );
  }

  /**
   * Verify JWT token
   * @param {string} token - JWT token
   * @returns {Object} - Decoded token
   */
  static verifyToken(token) {
    try {
      return jwt.verify(
        token,
        process.env.JWT_SECRET || 'your-secret-key-change-in-production',
        {
          issuer: 'itinerary-api',
          audience: 'itinerary-app',
        }
      );
    } catch (error) {
      throw new AppError('Invalid or expired token', 401, 'INVALID_TOKEN');
    }
  }

  /**
   * Get user by ID
   * @param {string} userId - User ID
   * @returns {Object} - User document
   */
  static async getUserById(userId) {
    const user = await User.findById(userId);
    if (!user) {
      throw new AppError('User not found', 404, 'USER_NOT_FOUND');
    }
    return user;
  }

  /**
   * Get user by email
   * @param {string} email - User email
   * @returns {Object} - User document
   */
  static async getUserByEmail(email) {
    const user = await User.findOne({ email });
    if (!user) {
      throw new AppError('User not found', 404, 'USER_NOT_FOUND');
    }
    return user;
  }

  /**
   * Update user profile
   * @param {string} userId - User ID
   * @param {Object} updateData - Data to update
   * @returns {Object} - Updated user
   */
  static async updateUserProfile(userId, updateData) {
    const allowedFields = ['name', 'bio', 'phone', 'country', 'avatar', 'preferences'];
    const updates = {};

    Object.keys(updateData).forEach((key) => {
      if (allowedFields.includes(key)) {
        updates[key] = updateData[key];
      }
    });

    const user = await User.findByIdAndUpdate(userId, updates, {
      new: true,
      runValidators: true,
    });

    if (!user) {
      throw new AppError('User not found', 404, 'USER_NOT_FOUND');
    }

    return user;
  }
}

module.exports = AuthService;
