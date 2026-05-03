/**
 * Trip Controller
 * Path: controllers/tripController.js
 * Handles trip-related HTTP requests
 */

const TripService = require('../services/tripService');

class TripController {
  /**
   * POST /api/trips
   * Create a new trip
   */
  static async createTrip(req, res, next) {
    try {
      const trip = await TripService.createTrip(req.user.id, req.body);
      res.status(201).json({
        success: true,
        data: trip,
        error: null,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/trips
   * Get all trips for the current user
   */
  static async getUserTrips(req, res, next) {
    try {
      const result = await TripService.getUserTrips(req.user.id, req.query);
      res.status(200).json({
        success: true,
        data: result.data,
        pagination: result.pagination,
        error: null,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/trips/:id
   * Get a specific trip by ID
   */
  static async getTripById(req, res, next) {
    try {
      const trip = await TripService.getTripById(req.params.id, req.user.id);
      res.status(200).json({
        success: true,
        data: trip,
        error: null,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PUT /api/trips/:id
   * Update a trip
   */
  static async updateTrip(req, res, next) {
    try {
      const trip = await TripService.updateTrip(req.params.id, req.user.id, req.body);
      res.status(200).json({
        success: true,
        data: trip,
        error: null,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * DELETE /api/trips/:id
   * Delete a trip
   */
  static async deleteTrip(req, res, next) {
    try {
      const result = await TripService.deleteTrip(req.params.id, req.user.id);
      res.status(200).json({
        success: true,
        data: result,
        error: null,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/trips/:id/itinerary
   * Add an itinerary item to a trip
   */
  static async addItineraryItem(req, res, next) {
    try {
      const trip = await TripService.addItineraryItem(
        req.params.id,
        req.user.id,
        req.body
      );
      res.status(201).json({
        success: true,
        data: trip,
        error: null,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PUT /api/trips/:id/itinerary/:itemId
   * Update an itinerary item
   */
  static async updateItineraryItem(req, res, next) {
    try {
      const trip = await TripService.updateItineraryItem(
        req.params.id,
        req.params.itemId,
        req.user.id,
        req.body
      );
      res.status(200).json({
        success: true,
        data: trip,
        error: null,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * DELETE /api/trips/:id/itinerary/:itemId
   * Delete an itinerary item
   */
  static async deleteItineraryItem(req, res, next) {
    try {
      // Implementation similar to update
      const trip = await TripService.getTripById(req.params.id, req.user.id);
      trip.itineraryItems.id(req.params.itemId).deleteOne();
      await trip.save();

      res.status(200).json({
        success: true,
        data: trip,
        error: null,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/trips/:id/collaborators
   * Add a collaborator to a trip
   */
  static async addCollaborator(req, res, next) {
    try {
      const trip = await TripService.addCollaborator(
        req.params.id,
        req.user.id,
        req.body.collaboratorId
      );
      res.status(200).json({
        success: true,
        data: trip,
        error: null,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/trips/stats
   * Get trip statistics for the current user
   */
  static async getTripStats(req, res, next) {
    try {
      const stats = await TripService.getTripStats(req.user.id);
      res.status(200).json({
        success: true,
        data: stats,
        error: null,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = TripController;
