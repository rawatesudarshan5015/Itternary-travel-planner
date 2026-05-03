const Joi = require('joi');
const logger = require('../utils/logger');
const { ValidationError } = require('../utils/errorHandler');

/**
 * Request Validation Middleware Factory
 * Validates request body, params, query against Joi schema
 * @param {Object} schema - Joi schema object with body, params, query properties
 * @returns {Function} Express middleware function
 */
const validateInput = (schema) => {
  return (req, res, next) => {
    const objectToValidate = {};

    // Gather data from different sources based on schema
    if (schema.body) {
      objectToValidate.body = req.body;
    }
    if (schema.params) {
      objectToValidate.params = req.params;
    }
    if (schema.query) {
      objectToValidate.query = req.query;
    }

    // Build combined schema for validation
    const validationSchema = Joi.object().keys({
      ...(schema.body && { body: schema.body }),
      ...(schema.params && { params: schema.params }),
      ...(schema.query && { query: schema.query }),
    });

    // Validate
    const { error, value } = validationSchema.validate(objectToValidate, {
      abortEarly: false, // Return all errors, not just first
      stripUnknown: true, // Remove unknown properties
      convert: true, // Convert types automatically
    });

    if (error) {
      const details = error.details.map((detail) => ({
        field: detail.path.join('.'),
        message: detail.message,
        type: detail.type,
      }));

      logger.warn({
        message: 'Validation failed',
        method: req.method,
        path: req.path,
        details,
      });

      const validationError = new ValidationError('Request validation failed', {
        details,
      });
      return next(validationError);
    }

    // Attach validated data to request
    if (value.body) req.body = value.body;
    if (value.params) req.params = value.params;
    if (value.query) req.query = value.query;

    next();
  };
};

/**
 * Common validation schemas for reuse
 */
const schemas = {
  // Pagination
  pagination: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10),
    sort: Joi.string().default('-createdAt'),
  }),

  // Common ID validation
  id: Joi.object({
    id: Joi.string().regex(/^[0-9a-fA-F]{24}$/).required(), // MongoDB ObjectId
  }),

  // Common email validation
  email: Joi.string().email().lowercase().trim().required(),

  // Common password validation (min 8 chars, 1 uppercase, 1 number, 1 special)
  password: Joi.string()
    .min(8)
    .regex(/[A-Z]/)
    .regex(/[0-9]/)
    .regex(/[^a-zA-Z0-9]/)
    .messages({
      'string.pattern.base': 'Password must contain uppercase, number, and special character',
    })
    .required(),

  // Authentication credentials
  loginCredentials: Joi.object({
    email: Joi.string().email().lowercase().trim().required(),
    password: Joi.string().required(),
  }),

  // User creation
  createUser: Joi.object({
    email: Joi.string().email().lowercase().trim().required(),
    password: Joi.string()
      .min(8)
      .regex(/[A-Z]/)
      .regex(/[0-9]/)
      .regex(/[^a-zA-Z0-9]/)
      .messages({
        'string.pattern.base': 'Password must contain uppercase, number, and special character',
      })
      .required(),
    firstName: Joi.string().trim().max(50).required(),
    lastName: Joi.string().trim().max(50).required(),
  }),
};

module.exports = { validateInput, schemas };
