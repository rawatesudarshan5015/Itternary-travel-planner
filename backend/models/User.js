/**
 * User Model - MongoDB Schema
 * Path: models/User.js
 */

const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    // Basic Info
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    avatar: {
      type: String,
      default: null,
    },

    // Authentication
    googleId: {
      type: String,
      default: null,
      index: true,
    },
    password: {
      type: String,
      default: null,
    },

    // Profile
    bio: {
      type: String,
      default: '',
    },
    phone: {
      type: String,
      default: null,
    },
    country: {
      type: String,
      default: null,
    },

    // Preferences
    preferences: {
      newsletter: { type: Boolean, default: true },
      notifications: { type: Boolean, default: true },
      language: { type: String, default: 'en' },
      currency: { type: String, default: 'USD' },
      theme: { type: String, enum: ['light', 'dark'], default: 'light' },
    },

    // Account Status
    isVerified: {
      type: Boolean,
      default: true, // Google users are auto-verified
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    lastLogin: {
      type: Date,
      default: null,
    },

    // Metadata
    role: {
      type: String,
      enum: ['user', 'admin', 'moderator'],
      default: 'user',
    },
    loginCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(doc, ret) {
        delete ret.password;
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Index for queries
userSchema.index({ createdAt: -1 });
userSchema.index({ lastLogin: -1 });

module.exports = mongoose.model('User', userSchema);
