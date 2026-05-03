// Backend Constants

// HTTP Status Codes
const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  RATE_LIMIT: 429,
  INTERNAL_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
};

// Error Codes
const ERROR_CODES = {
  INVALID_EMAIL: 'INVALID_EMAIL',
  INVALID_PASSWORD: 'INVALID_PASSWORD',
  INVALID_DATE: 'INVALID_DATE',
  INVALID_BUDGET: 'INVALID_BUDGET',
  USER_EXISTS: 'USER_EXISTS',
  USER_NOT_FOUND: 'USER_NOT_FOUND',
  TRIP_NOT_FOUND: 'TRIP_NOT_FOUND',
  DESTINATION_NOT_FOUND: 'DESTINATION_NOT_FOUND',
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  INVALID_TOKEN: 'INVALID_TOKEN',
  TOKEN_EXPIRED: 'TOKEN_EXPIRED',
  RATE_LIMIT_EXCEEDED: 'RATE_LIMIT_EXCEEDED',
  INTERNAL_ERROR: 'INTERNAL_SERVER_ERROR',
};

// Expense Categories
const EXPENSE_CATEGORIES = [
  'Hotel',
  'Food',
  'Transport',
  'Activities',
  'Shopping',
  'Other',
];

// JWT Configuration
const JWT_CONFIG = {
  EXPIRY: process.env.JWT_EXPIRY || '7d',
  REFRESH_EXPIRY: '30d',
};

// API Response Format
const API_RESPONSE = {
  success: (data = null) => ({
    success: true,
    data,
    error: null,
  }),
  error: (code, message, statusCode = 500, details = {}) => ({
    success: false,
    data: null,
    error: {
      code,
      message,
      statusCode,
      ...details,
    },
  }),
};

// Pagination
const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 10,
  MAX_LIMIT: 100,
};

// Date Limits
const DATE_LIMITS = {
  MIN_TRIP_DURATION_DAYS: 1,
  MAX_TRIP_DURATION_DAYS: 365,
};

// Trip Budget Limits
const BUDGET_LIMITS = {
  MIN_BUDGET: 0,
  MAX_BUDGET: 1000000,
};

// API Rate Limits
const RATE_LIMITS = {
  GLOBAL: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // 100 requests per window
  },
  STRICT: {
    windowMs: 60 * 1000, // 1 minute
    max: 5, // 5 requests per minute
  },
};

// Cache TTL (Time To Live) in seconds
const CACHE_TTL = {
  SHORT: 5 * 60, // 5 minutes
  MEDIUM: 30 * 60, // 30 minutes
  LONG: 24 * 60 * 60, // 24 hours
  WEATHER: 24 * 60 * 60, // 24 hours
  PLACES: 24 * 60 * 60, // 24 hours
  DISTANCE: 7 * 24 * 60 * 60, // 7 days
};

// Google APIs
const GOOGLE_APIS = {
  PLACES_TYPES: ['tourist_attraction', 'museum', 'park', 'restaurant', 'landmark'],
  PLACES_RADIUS: 5000, // meters
  MAPS_ZOOM_DEFAULT: 12,
};

// Gemini AI Model
const GEMINI_CONFIG = {
  MODEL: 'gemini-1.5-flash',
  MAX_OUTPUT_TOKENS: 8000,
  TEMPERATURE: 0.7,
  MAX_RETRIES: 3,
  RETRY_DELAY: 1000, // ms
};

module.exports = {
  HTTP_STATUS,
  ERROR_CODES,
  EXPENSE_CATEGORIES,
  JWT_CONFIG,
  API_RESPONSE,
  PAGINATION,
  DATE_LIMITS,
  BUDGET_LIMITS,
  RATE_LIMITS,
  CACHE_TTL,
  GOOGLE_APIS,
  GEMINI_CONFIG,
};
