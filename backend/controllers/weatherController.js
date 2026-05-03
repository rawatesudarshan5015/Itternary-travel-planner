/**
 * Weather Controller
 * Path: controllers/weatherController.js
 * Handles weather-related HTTP requests
 */

const WeatherService = require('../services/weatherService');

class WeatherController {
  /**
   * GET /api/weather/current?city=X&country=Y
   * Get current weather for a city
   */
  static async getCurrentWeather(req, res, next) {
    try {
      const { city, country } = req.query;

      if (!city) {
        return res.status(400).json({
          success: false,
          error: { message: 'City parameter is required' },
        });
      }

      const weather = await WeatherService.getCurrentWeather(city, country);

      res.status(200).json({
        success: true,
        data: weather,
        error: null,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/weather/forecast?city=X&country=Y
   * Get 5-day weather forecast for a city
   */
  static async getForecast(req, res, next) {
    try {
      const { city, country } = req.query;

      if (!city) {
        return res.status(400).json({
          success: false,
          error: { message: 'City parameter is required' },
        });
      }

      const forecast = await WeatherService.getForecast(city, country);

      res.status(200).json({
        success: true,
        data: forecast,
        error: null,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = WeatherController;
