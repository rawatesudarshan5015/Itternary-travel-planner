/**
 * Trip Service
 * Path: services/tripService.js
 * Handles trip CRUD operations and business logic
 */

const Trip = require('../models/Trip');
const { AppError, ValidationError } = require('../utils/errorHandler');
const logger = require('../utils/logger');

class TripService {
  /**
   * Create a new trip
   * @param {string} userId - User ID
   * @param {Object} tripData - Trip data
   * @returns {Object} - Created trip
   */
  static async createTrip(userId, tripData) {
    try {
      const trip = new Trip({
        userId,
        title: tripData.title,
        description: tripData.description || '',
        destinations: tripData.destinations || [],
        startDate: tripData.startDate,
        endDate: tripData.endDate,
        budget: {
          currency: tripData.currency || 'USD',
          total: tripData.budget || 0,
        },
        tripType: tripData.tripType || 'solo',
        visibility: tripData.visibility || 'private',
        itineraryItems: tripData.itineraryItems || [],
      });

      await trip.save();

      logger.info('Trip created', {
        tripId: trip._id,
        userId,
        title: trip.title,
      });

      return trip;
    } catch (error) {
      if (error.name === 'ValidationError') {
        throw new ValidationError('Invalid trip data', {
          details: Object.entries(error.errors).map(([field, err]) => ({
            field,
            message: err.message,
          })),
        });
      }
      throw new AppError('Failed to create trip', 500, 'TRIP_CREATE_ERROR');
    }
  }

  /**
   * Get all trips for a user
   * @param {string} userId - User ID
   * @param {Object} options - Pagination and filter options
   * @returns {Object} - { trips, total, page, pages }
   */
  static async getUserTrips(userId, options = {}) {
    try {
      const page = parseInt(options.page) || 1;
      const limit = parseInt(options.limit) || 10;
      const skip = (page - 1) * limit;

      const filter = { userId };

      // Filter by status if provided
      if (options.status) {
        filter.status = options.status;
      }

      // Filter by visibility
      if (options.visibility) {
        filter.visibility = options.visibility;
      }

      // Exclude archived by default
      if (!options.includeArchived) {
        filter.isArchived = false;
      }

      const trips = await Trip.find(filter)
        .sort({ startDate: -1 })
        .skip(skip)
        .limit(limit)
        .populate('userId', 'name email avatar');

      const total = await Trip.countDocuments(filter);
      const pages = Math.ceil(total / limit);

      return {
        success: true,
        data: trips,
        pagination: {
          page,
          limit,
          total,
          pages,
        },
      };
    } catch (error) {
      throw new AppError('Failed to fetch trips', 500, 'TRIP_FETCH_ERROR');
    }
  }

  /**
   * Get trip by ID
   * @param {string} tripId - Trip ID
   * @param {string} userId - User ID (for authorization)
   * @returns {Object} - Trip document
   */
  static async getTripById(tripId, userId = null) {
    try {
      const trip = await Trip.findById(tripId).populate('userId', 'name email avatar');

      if (!trip) {
        throw new AppError('Trip not found', 404, 'TRIP_NOT_FOUND');
      }

      // Check authorization (if userId provided, user must be owner or collaborator)
      if (userId && !trip.userId._id.equals(userId) && !trip.collaborators.includes(userId)) {
        throw new AppError('Not authorized to view this trip', 403, 'UNAUTHORIZED');
      }

      return trip;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      if (error.kind === 'ObjectId') {
        throw new AppError('Invalid trip ID', 400, 'INVALID_ID');
      }
      throw new AppError('Failed to fetch trip', 500, 'TRIP_FETCH_ERROR');
    }
  }

  /**
   * Update trip
   * @param {string} tripId - Trip ID
   * @param {string} userId - User ID (for authorization)
   * @param {Object} updateData - Data to update
   * @returns {Object} - Updated trip
   */
  static async updateTrip(tripId, userId, updateData) {
    try {
      const trip = await Trip.findById(tripId);

      if (!trip) {
        throw new AppError('Trip not found', 404, 'TRIP_NOT_FOUND');
      }

      // Only owner can update
      if (!trip.userId.equals(userId)) {
        throw new AppError('Not authorized to update this trip', 403, 'UNAUTHORIZED');
      }

      // Allowed fields to update
      const allowedFields = [
        'title',
        'description',
        'destinations',
        'startDate',
        'endDate',
        'budget',
        'status',
        'visibility',
        'tripType',
        'tags',
        'coverImage',
      ];

      Object.keys(updateData).forEach((key) => {
        if (allowedFields.includes(key)) {
          if (key === 'budget' && typeof updateData[key] === 'object') {
            trip.budget = { ...trip.budget, ...updateData[key] };
          } else {
            trip[key] = updateData[key];
          }
        }
      });

      await trip.save();

      logger.info('Trip updated', {
        tripId: trip._id,
        userId,
      });

      return trip;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Failed to update trip', 500, 'TRIP_UPDATE_ERROR');
    }
  }

  /**
   * Delete trip
   * @param {string} tripId - Trip ID
   * @param {string} userId - User ID (for authorization)
   */
  static async deleteTrip(tripId, userId) {
    try {
      const trip = await Trip.findById(tripId);

      if (!trip) {
        throw new AppError('Trip not found', 404, 'TRIP_NOT_FOUND');
      }

      // Only owner can delete
      if (!trip.userId.equals(userId)) {
        throw new AppError('Not authorized to delete this trip', 403, 'UNAUTHORIZED');
      }

      await Trip.findByIdAndDelete(tripId);

      logger.info('Trip deleted', {
        tripId,
        userId,
      });

      return { success: true, message: 'Trip deleted successfully' };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Failed to delete trip', 500, 'TRIP_DELETE_ERROR');
    }
  }

  /**
   * Add itinerary item
   * @param {string} tripId - Trip ID
   * @param {string} userId - User ID
   * @param {Object} itemData - Itinerary item data
   * @returns {Object} - Updated trip
   */
  static async addItineraryItem(tripId, userId, itemData) {
    try {
      const trip = await Trip.findById(tripId);

      if (!trip) {
        throw new AppError('Trip not found', 404, 'TRIP_NOT_FOUND');
      }

      if (!trip.userId.equals(userId)) {
        throw new AppError('Not authorized', 403, 'UNAUTHORIZED');
      }

      trip.itineraryItems.push({
        day: itemData.day,
        time: itemData.time || '09:00',
        activity: itemData.activity,
        description: itemData.description || '',
        location: itemData.location || '',
        duration: itemData.duration || 60,
        category: itemData.category || 'activity',
        cost: itemData.cost || 0,
        notes: itemData.notes || '',
      });

      await trip.save();
      return trip;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Failed to add itinerary item', 500, 'ITINERARY_ADD_ERROR');
    }
  }

  /**
   * Update itinerary item
   * @param {string} tripId - Trip ID
   * @param {string} itemId - Item ID
   * @param {string} userId - User ID
   * @param {Object} updateData - Data to update
   * @returns {Object} - Updated trip
   */
  static async updateItineraryItem(tripId, itemId, userId, updateData) {
    try {
      const trip = await Trip.findById(tripId);

      if (!trip) {
        throw new AppError('Trip not found', 404, 'TRIP_NOT_FOUND');
      }

      if (!trip.userId.equals(userId)) {
        throw new AppError('Not authorized', 403, 'UNAUTHORIZED');
      }

      const item = trip.itineraryItems.id(itemId);
      if (!item) {
        throw new AppError('Itinerary item not found', 404, 'ITEM_NOT_FOUND');
      }

      Object.assign(item, updateData);
      await trip.save();
      return trip;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Failed to update itinerary item', 500, 'ITINERARY_UPDATE_ERROR');
    }
  }

  /**
   * Add collaborator to trip
   * @param {string} tripId - Trip ID
   * @param {string} userId - User ID (owner)
   * @param {string} collaboratorId - Collaborator user ID
   * @returns {Object} - Updated trip
   */
  static async addCollaborator(tripId, userId, collaboratorId) {
    try {
      const trip = await Trip.findById(tripId);

      if (!trip) {
        throw new AppError('Trip not found', 404, 'TRIP_NOT_FOUND');
      }

      if (!trip.userId.equals(userId)) {
        throw new AppError('Only owner can add collaborators', 403, 'UNAUTHORIZED');
      }

      if (!trip.collaborators.includes(collaboratorId)) {
        trip.collaborators.push(collaboratorId);
        await trip.save();
      }

      return trip;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Failed to add collaborator', 500, 'COLLABORATOR_ADD_ERROR');
    }
  }

  /**
   * Get trip statistics
   * @param {string} userId - User ID
   * @returns {Object} - Stats
   */
  static async getTripStats(userId) {
    try {
      const now = new Date();

      const upcoming = await Trip.countDocuments({
        userId,
        startDate: { $gt: now },
        isArchived: false,
      });

      const ongoing = await Trip.countDocuments({
        userId,
        startDate: { $lte: now },
        endDate: { $gte: now },
        isArchived: false,
      });

      const completed = await Trip.countDocuments({
        userId,
        endDate: { $lt: now },
        isArchived: false,
      });

      const totalBudget = await Trip.aggregate([
        { $match: { userId: mongoose.Types.ObjectId(userId), isArchived: false } },
        { $group: { _id: null, total: { $sum: '$budget.total' } } },
      ]);

      return {
        upcoming,
        ongoing,
        completed,
        totalBudget: totalBudget[0]?.total || 0,
      };
    } catch (error) {
      throw new AppError('Failed to fetch stats', 500, 'STATS_ERROR');
    }
  }
}

module.exports = TripService;
