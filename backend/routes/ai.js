/**
 * AI Routes
 * Path: routes/ai.js
 * AI-powered itinerary generation endpoints
 */

const express = require('express');
const router = express.Router();
const rateLimit = require('express-rate-limit');
const Joi = require('joi');
const AIController = require('../controllers/aiController');
const { authenticate } = require('../middleware/authMiddleware');

// Rate limiting for AI endpoints (10 requests per minute per user)
const aiRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10,
  message: {
    success: false,
    error: {
      message: 'Too many AI requests. Please wait a moment before trying again.',
      code: 'AI_RATE_LIMIT',
    },
  },
  keyGenerator: (req) => req.user?.id || req.ip,
});

// Validation middleware
const validate = (schema) => (req, res, next) => {
  const { error } = schema.validate(req.body, { abortEarly: false });
  if (error) {
    console.warn('Validation Error:', error.details.map(d => d.message));
    return res.status(400).json({
      success: false,
      error: {
        message: 'Validation error',
        details: error.details.map((d) => d.message),
      },
    });
  }
  next();
};

// Schemas
const generateItinerarySchema = Joi.object({
  tripId: Joi.string().required().messages({
    'string.empty': 'Trip ID is required',
    'any.required': 'Trip ID is required',
  }),
});

const suggestActivitiesSchema = Joi.object({
  destination: Joi.string().required().messages({
    'string.empty': 'Destination is required',
    'any.required': 'Destination is required',
  }),
  category: Joi.string()
    .valid('transport', 'accommodation', 'activity', 'dining', 'shopping', 'other')
    .optional(),
  budget: Joi.number().min(0).optional(),
  currency: Joi.string().default('USD').optional(),
});

const smartPlanSchema = Joi.object({
  destination: Joi.string().required(),
  startDate: Joi.date().iso().required(),
  endDate: Joi.date().iso().required(),
  budget: Joi.number().min(0).required(),
  currency: Joi.string().default('USD').required(),
  tripType: Joi.string().valid('solo', 'couple', 'family', 'group', 'business').required(),
  preferences: Joi.string().allow('').optional(),
});

// All AI routes require authentication
router.use(authenticate);
router.use(aiRateLimiter);

/**
 * POST /api/ai/generate-itinerary
 * Generate AI-powered itinerary for an existing trip
 */
router.post(
  '/generate-itinerary',
  validate(generateItinerarySchema),
  AIController.generateItinerary
);

/**
 * POST /api/ai/suggest-activities
 * Get quick activity suggestions for a destination
 */
router.post(
  '/suggest-activities',
  validate(suggestActivitiesSchema),
  AIController.suggestActivities
);

/**
 * POST /api/ai/smart-plan
 * Generate a full preview plan
 */
router.post(
  '/smart-plan',
  validate(smartPlanSchema),
  AIController.generateSmartPlan
);

module.exports = router;
