/**
 * Trip Model - MongoDB Schema
 * Path: models/Trip.js
 * Represents a travel trip/itinerary
 */

const mongoose = require('mongoose');

const tripSchema = new mongoose.Schema(
  {
    // Basic Info
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    description: {
      type: String,
      default: '',
      maxlength: 500,
    },
    coverImage: {
      type: String,
      default: null,
    },

    // Destination Info
    destinations: [
      {
        name: {
          type: String,
          required: true,
        },
        country: {
          type: String,
          required: true,
        },
        coordinates: {
          type: {
            type: String,
            enum: ['Point'],
            default: 'Point',
          },
          coordinates: [Number], // [longitude, latitude]
        },
        placeId: {
          type: String,
          default: null,
        },
        days: {
          type: Number,
          default: 1,
        },
      },
    ],

    // Dates
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
    duration: {
      type: Number, // Days
      default: 0,
    },

    // Budget
    budget: {
      currency: {
        type: String,
        default: 'USD',
      },
      total: {
        type: Number,
        default: 0,
      },
      spent: {
        type: Number,
        default: 0,
      },
      remaining: {
        type: Number,
        default: 0,
      },
    },

    // Itinerary Items
    itineraryItems: [
      {
        day: {
          type: Number,
          required: true,
        },
        time: {
          type: String,
          default: '09:00',
        },
        activity: {
          type: String,
          required: true,
        },
        description: {
          type: String,
          default: '',
        },
        location: {
          type: String,
          default: '',
        },
        duration: {
          type: Number, // Minutes
          default: 60,
        },
        category: {
          type: String,
          enum: ['transport', 'accommodation', 'activity', 'dining', 'shopping', 'other'],
          default: 'activity',
        },
        cost: {
          type: Number,
          default: 0,
        },
        notes: {
          type: String,
          default: '',
        },
        completed: {
          type: Boolean,
          default: false,
        },
      },
    ],

    // Travelers
    travelers: [
      {
        userId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
        name: String,
        role: {
          type: String,
          enum: ['organizer', 'participant'],
          default: 'participant',
        },
        addedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],

    // Trip Status
    status: {
      type: String,
      enum: ['planning', 'upcoming', 'ongoing', 'completed', 'cancelled'],
      default: 'planning',
    },
    visibility: {
      type: String,
      enum: ['private', 'friends', 'public'],
      default: 'private',
    },
    isArchived: {
      type: Boolean,
      default: false,
    },

    // Tags & Categories
    tags: [String],
    tripType: {
      type: String,
      enum: ['solo', 'couple', 'family', 'group', 'business'],
      default: 'solo',
    },

    // Metadata
    savedDestinations: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Destination',
      },
    ],
    collaborators: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
  },
  {
    timestamps: true,
    toJSON: {
      transform(doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Calculate duration before saving
tripSchema.pre('save', function (next) {
  if (this.startDate && this.endDate) {
    const durationMs = this.endDate - this.startDate;
    this.duration = Math.ceil(durationMs / (1000 * 60 * 60 * 24));
  }

  // Calculate remaining budget
  if (this.budget.total && this.budget.spent) {
    this.budget.remaining = this.budget.total - this.budget.spent;
  }

  next();
});

// Indexes
tripSchema.index({ userId: 1, createdAt: -1 });
tripSchema.index({ status: 1, userId: 1 });
tripSchema.index({ startDate: 1 });
tripSchema.index({ 'destinations.coordinates': '2dsphere' }); // Geospatial index

module.exports = mongoose.model('Trip', tripSchema);
