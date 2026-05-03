/**
 * Weather Routes
 * Path: routes/weather.js
 * Weather forecast endpoints
 */

const express = require('express');
const router = express.Router();
const WeatherController = require('../controllers/weatherController');
const { authenticate } = require('../middleware/authMiddleware');

// All weather routes require authentication
router.use(authenticate);

/**
 * GET /api/weather/current?city=Paris&country=FR
 * Get current weather for a city
 */
router.get('/current', WeatherController.getCurrentWeather);

/**
 * GET /api/weather/forecast?city=Paris&country=FR
 * Get 5-day weather forecast
 */
router.get('/forecast', WeatherController.getForecast);

module.exports = router;
