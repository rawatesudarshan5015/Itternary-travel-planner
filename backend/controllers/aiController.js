/**
 * AI Controller
 * Path: controllers/aiController.js
 * Handles AI-related HTTP requests
 */

const AIService = require('../services/aiService');
const TripService = require('../services/tripService');

class AIController {
  /**
   * POST /api/ai/generate-itinerary
   * Generate a full AI itinerary for an existing trip
   */
  static async generateItinerary(req, res, next) {
    try {
      const { tripId } = req.body;

      // Fetch trip data (also verifies ownership/access)
      const trip = await TripService.getTripById(tripId, req.user.id);

      // Generate AI suggestions
      const suggestions = await AIService.generateItinerary(trip);

      res.status(200).json({
        success: true,
        data: {
          tripId: trip._id,
          tripTitle: trip.title,
          suggestions,
          totalSuggestions: suggestions.length,
        },
        error: null,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/ai/suggest-activities
   * Get quick activity suggestions for a destination
   */
  static async suggestActivities(req, res, next) {
    try {
      const { destination, category, budget, currency } = req.body;

      const suggestions = await AIService.suggestActivities({
        destination,
        category,
        budget,
        currency,
      });

      res.status(200).json({
        success: true,
        data: {
          destination,
          suggestions,
          totalSuggestions: suggestions.length,
        },
        error: null,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/ai/smart-plan
   * Generate a full preview plan before saving the trip
   */
  static async generateSmartPlan(req, res, next) {
    try {
      const { destination, startDate, endDate, budget, currency, tripType, preferences } = req.body;

      const plan = await AIService.generateSmartPlan({
        destination,
        startDate,
        endDate,
        budget,
        currency,
        tripType,
        preferences,
      });

      res.status(200).json({
        success: true,
        data: plan,
        error: null,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = AIController;
