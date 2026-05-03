/**
 * Test Routes - For validating error handling & middleware
 * DELETE AFTER TESTING (will be removed before production)
 */

const express = require('express');
const { asyncHandler } = require('../middleware/errorHandler');
const { validateInput } = require('../middleware/validateInput');
const { AppError, ValidationError, NotFoundError } = require('../utils/errorHandler');

const router = express.Router();

/**
 * GET /api/test/success
 * Returns a successful response
 */
router.get('/success', (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      message: 'This is a successful response',
      timestamp: new Date().toISOString(),
    },
    error: null,
  });
});

/**
 * GET /api/test/validation-error
 * Returns validation error
 */
router.post(
  '/validation-error',
  validateInput({
    body: require('joi').object({
      email: require('joi').string().email().required(),
      age: require('joi').number().min(18).required(),
    }),
  }),
  (req, res) => {
    res.status(200).json({
      success: true,
      data: { message: 'Validation passed' },
      error: null,
    });
  }
);

/**
 * GET /api/test/app-error
 * Throws a custom AppError
 */
router.get('/app-error', asyncHandler(async (req, res) => {
  throw new AppError('This is a test app error', 400, 'TEST_ERROR', {
    field: 'testField',
    reason: 'Testing error handling',
  });
}));

/**
 * GET /api/test/not-found
 * Throws a NotFoundError
 */
router.get('/not-found', asyncHandler(async (req, res) => {
  throw new NotFoundError('Resource not found');
}));

/**
 * GET /api/test/server-error
 * Throws a generic error (500)
 */
router.get('/server-error', asyncHandler(async (req, res) => {
  throw new Error('This is a generic server error');
}));

/**
 * GET /api/test/async-error
 * Demonstrates async error handling
 */
router.get('/async-error', asyncHandler(async (req, res) => {
  // Simulate an async operation that fails
  await new Promise((resolve, reject) => {
    setTimeout(() => {
      reject(new AppError('Async operation failed', 500, 'ASYNC_ERROR'));
    }, 100);
  });
}));

module.exports = router;
