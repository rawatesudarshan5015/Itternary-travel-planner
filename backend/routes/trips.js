/**
 * Trip Routes
 * Path: routes/trips.js
 * All trip-related endpoints with authentication
 */

const express = require('express');
const Joi = require('joi');
const { validateInput } = require('../middleware/validateInput');
const { asyncHandler } = require('../middleware/errorHandler');
const authMiddleware = require('../middleware/authMiddleware');
const tripController = require('../controllers/tripController');

const router = express.Router();

// All routes require authentication
router.use(authMiddleware.authenticate);

/**
 * POST /api/trips
 * Create a new trip
 */
router.post(
  '/',
  validateInput({
    body: Joi.object({
      title: Joi.string().required().max(100),
      description: Joi.string().max(500).optional(),
      destinations: Joi.array().optional(),
      startDate: Joi.date().required(),
      endDate: Joi.date().required().min(Joi.ref('startDate')),
      budget: Joi.number().min(0).optional(),
      currency: Joi.string().default('USD').optional(),
      tripType: Joi.string()
        .valid('solo', 'couple', 'family', 'group', 'business')
        .optional(),
      visibility: Joi.string()
        .valid('private', 'friends', 'public')
        .optional(),
      tags: Joi.array().items(Joi.string()).optional(),
      coverImage: Joi.string().uri().optional(),
    }),
  }),
  asyncHandler(tripController.createTrip)
);

/**
 * GET /api/trips
 * Get all trips for current user with pagination
 * Query params: page, limit, status, visibility, includeArchived
 */
router.get(
  '/',
  validateInput({
    query: Joi.object({
      page: Joi.number().integer().min(1).optional(),
      limit: Joi.number().integer().min(1).max(100).optional(),
      status: Joi.string()
        .valid('planning', 'upcoming', 'ongoing', 'completed', 'cancelled')
        .optional(),
      visibility: Joi.string()
        .valid('private', 'friends', 'public')
        .optional(),
      includeArchived: Joi.boolean().optional(),
    }),
  }),
  asyncHandler(tripController.getUserTrips)
);

/**
 * GET /api/trips/stats
 * Get trip statistics (must come before /:id route)
 */
router.get(
  '/stats',
  asyncHandler(tripController.getTripStats)
);

/**
 * GET /api/trips/:id
 * Get a specific trip by ID
 */
router.get(
  '/:id',
  validateInput({
    params: Joi.object({
      id: Joi.string().regex(/^[0-9a-fA-F]{24}$/).required(),
    }),
  }),
  asyncHandler(tripController.getTripById)
);

/**
 * PUT /api/trips/:id
 * Update a trip (full or partial)
 */
router.put(
  '/:id',
  validateInput({
    params: Joi.object({
      id: Joi.string().regex(/^[0-9a-fA-F]{24}$/).required(),
    }),
    body: Joi.object({
      title: Joi.string().max(100).optional(),
      description: Joi.string().max(500).optional(),
      destinations: Joi.array().optional(),
      startDate: Joi.date().optional(),
      endDate: Joi.date().optional(),
      budget: Joi.object({
        currency: Joi.string().optional(),
        total: Joi.number().min(0).optional(),
        spent: Joi.number().min(0).optional(),
      }).optional(),
      status: Joi.string()
        .valid('planning', 'upcoming', 'ongoing', 'completed', 'cancelled')
        .optional(),
      visibility: Joi.string()
        .valid('private', 'friends', 'public')
        .optional(),
      tripType: Joi.string()
        .valid('solo', 'couple', 'family', 'group', 'business')
        .optional(),
      tags: Joi.array().items(Joi.string()).optional(),
      coverImage: Joi.string().uri().optional(),
    }),
  }),
  asyncHandler(tripController.updateTrip)
);

/**
 * DELETE /api/trips/:id
 * Delete a trip
 */
router.delete(
  '/:id',
  validateInput({
    params: Joi.object({
      id: Joi.string().regex(/^[0-9a-fA-F]{24}$/).required(),
    }),
  }),
  asyncHandler(tripController.deleteTrip)
);

/**
 * POST /api/trips/:id/itinerary
 * Add an itinerary item to a trip
 */
router.post(
  '/:id/itinerary',
  validateInput({
    params: Joi.object({
      id: Joi.string().regex(/^[0-9a-fA-F]{24}$/).required(),
    }),
    body: Joi.object({
      day: Joi.number().integer().min(1).required(),
      time: Joi.string().optional(),
      activity: Joi.string().required(),
      description: Joi.string().optional(),
      location: Joi.string().optional(),
      duration: Joi.number().integer().min(0).optional(),
      category: Joi.string()
        .valid('transport', 'accommodation', 'activity', 'dining', 'shopping', 'other')
        .optional(),
      cost: Joi.number().min(0).optional(),
      notes: Joi.string().optional(),
    }),
  }),
  asyncHandler(tripController.addItineraryItem)
);

/**
 * PUT /api/trips/:id/itinerary/:itemId
 * Update an itinerary item
 */
router.put(
  '/:id/itinerary/:itemId',
  validateInput({
    params: Joi.object({
      id: Joi.string().regex(/^[0-9a-fA-F]{24}$/).required(),
      itemId: Joi.string().required(),
    }),
    body: Joi.object({
      day: Joi.number().integer().min(1).optional(),
      time: Joi.string().optional(),
      activity: Joi.string().optional(),
      description: Joi.string().optional(),
      location: Joi.string().optional(),
      duration: Joi.number().integer().min(0).optional(),
      category: Joi.string()
        .valid('transport', 'accommodation', 'activity', 'dining', 'shopping', 'other')
        .optional(),
      cost: Joi.number().min(0).optional(),
      completed: Joi.boolean().optional(),
      notes: Joi.string().optional(),
    }),
  }),
  asyncHandler(tripController.updateItineraryItem)
);

/**
 * DELETE /api/trips/:id/itinerary/:itemId
 * Delete an itinerary item
 */
router.delete(
  '/:id/itinerary/:itemId',
  validateInput({
    params: Joi.object({
      id: Joi.string().regex(/^[0-9a-fA-F]{24}$/).required(),
      itemId: Joi.string().required(),
    }),
  }),
  asyncHandler(tripController.deleteItineraryItem)
);

/**
 * POST /api/trips/:id/collaborators
 * Add a collaborator to a trip
 */
router.post(
  '/:id/collaborators',
  validateInput({
    params: Joi.object({
      id: Joi.string().regex(/^[0-9a-fA-F]{24}$/).required(),
    }),
    body: Joi.object({
      collaboratorId: Joi.string().regex(/^[0-9a-fA-F]{24}$/).required(),
    }),
  }),
  asyncHandler(tripController.addCollaborator)
);

module.exports = router;
