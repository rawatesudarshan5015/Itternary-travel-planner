// Frontend - utils/constants.js
// Frontend constants and configurations

// API Configuration
export const API_CONFIG = {
  BASE_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000',
  TIMEOUT: 10000,
};

// Auth Configuration
export const AUTH_CONFIG = {
  NEXTAUTH_URL: process.env.NEXTAUTH_URL || 'http://localhost:3000',
  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
};

// Map Configuration
export const MAP_CONFIG = {
  GOOGLE_MAPS_API_KEY: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY,
  DEFAULT_ZOOM: 12,
  DEFAULT_CENTER: { lat: 20, lng: 0 },
};

// Toast Configuration
export const TOAST_CONFIG = {
  DURATION: 4000,
  SUCCESS_ICON: '✅',
  ERROR_ICON: '❌',
  INFO_ICON: 'ℹ️',
  WARNING_ICON: '⚠️',
};

// Expense Categories
export const EXPENSE_CATEGORIES = [
  'Hotel',
  'Food',
  'Transport',
  'Activities',
  'Shopping',
  'Other',
];

// Pagination
export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 10,
  MAX_LIMIT: 100,
};

// Date Formats
export const DATE_FORMATS = {
  SHORT: 'MMM DD, YYYY',
  LONG: 'MMMM DD, YYYY',
  FULL: 'dddd, MMMM DD, YYYY',
  TIME: 'hh:mm A',
  DATETIME: 'MMM DD, YYYY hh:mm A',
};

// Validation Rules
export const VALIDATION = {
  EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PASSWORD_MIN_LENGTH: 8,
  PASSWORD_PATTERN: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/,
  TRIP_NAME_MIN: 1,
  TRIP_NAME_MAX: 200,
  DESCRIPTION_MAX: 1000,
};

// Error Messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network error. Please check your connection.',
  SERVER_ERROR: 'Server error. Please try again later.',
  UNAUTHORIZED: 'Your session has expired. Please sign in again.',
  FORBIDDEN: 'You do not have permission to perform this action.',
  NOT_FOUND: 'Resource not found.',
  VALIDATION_ERROR: 'Please check your input and try again.',
  RATE_LIMIT: 'Too many requests. Please try again in a few moments.',
  GENERIC: 'Something went wrong. Please try again.',
};

// Success Messages
export const SUCCESS_MESSAGES = {
  TRIP_CREATED: 'Trip created successfully!',
  TRIP_UPDATED: 'Trip updated successfully!',
  TRIP_DELETED: 'Trip deleted successfully!',
  DESTINATION_ADDED: 'Destination added successfully!',
  DESTINATION_REMOVED: 'Destination removed successfully!',
  EXPENSE_ADDED: 'Expense logged successfully!',
  EXPENSE_DELETED: 'Expense deleted successfully!',
  ITINERARY_GENERATED: 'Itinerary generated successfully!',
};

// Loading Messages
export const LOADING_MESSAGES = {
  GENERATING_ITINERARY: 'Generating your itinerary with AI... This may take a moment.',
  OPTIMIZING_ROUTE: 'Optimizing your route... This may take a moment.',
  LOADING: 'Loading...',
  SAVING: 'Saving...',
  DELETING: 'Deleting...',
};

// Feature Flags
export const FEATURE_FLAGS = {
  ENABLE_ROUTE_OPTIMIZATION: true,
  ENABLE_WEATHER: true,
  ENABLE_OFFLINE: true,
  ENABLE_ANALYTICS: false,
};

// URLs
export const URLS = {
  HOME: '/',
  LOGIN: '/login',
  DASHBOARD: '/dashboard',
  PROFILE: '/profile',
  CREATE_TRIP: '/create-trip',
  TRIP_DETAIL: (id) => `/trip/${id}`,
  ITINERARY: (id) => `/itinerary/${id}`,
  EXPENSES: (id) => `/expenses/${id}`,
  MAP_VIEW: (id) => `/map-view/${id}`,
};
