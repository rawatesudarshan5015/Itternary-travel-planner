/**
 * Authentication Routes
 * Path: routes/auth.js
 */

const express = require('express');
const Joi = require('joi');
const { validateInput } = require('../middleware/validateInput');
const { asyncHandler } = require('../middleware/errorHandler');
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

/**
 * POST /api/auth/google-signin
 * Handle Google OAuth sign-in from NextAuth callback
 * Called by frontend after successful Google OAuth
 */
router.post(
  '/google-signin',
  validateInput({
    body: Joi.object({
      email: Joi.string().email().required(),
      name: Joi.string().required(),
      googleId: Joi.string().required(),
      image: Joi.string().allow('', null).optional(),
    }),
  }),
  asyncHandler(authController.handleGoogleSignIn)
);

/**
 * GET /api/auth/me
 * Get current authenticated user profile
 * Requires: JWT token in Authorization header
 */
router.get(
  '/me',
  authMiddleware.authenticate,
  asyncHandler(authController.getCurrentUser)
);

/**
 * PUT /api/auth/profile
 * Update current user profile
 * Requires: JWT token in Authorization header
 */
router.put(
  '/profile',
  authMiddleware.authenticate,
  validateInput({
    body: Joi.object({
      name: Joi.string().optional(),
      bio: Joi.string().max(500).optional(),
      phone: Joi.string().optional(),
      country: Joi.string().optional(),
      avatar: Joi.string().uri().optional(),
      preferences: Joi.object().optional(),
    }),
  }),
  asyncHandler(authController.updateProfile)
);

/**
 * POST /api/auth/verify-token
 * Verify JWT token validity
 * Requires: JWT token in Authorization header
 */
router.post(
  '/verify-token',
  asyncHandler(authController.verifyToken)
);

module.exports = router;
