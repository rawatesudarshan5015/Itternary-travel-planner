/**
 * Weather Service - OpenWeatherMap API Integration
 * Path: services/weatherService.js
 * Provides weather forecasts for trip destinations
 */

const axios = require('axios');
const { AppError } = require('../utils/errorHandler');
const logger = require('../utils/logger');

// Simple in-memory cache (5 min TTL)
const cache = new Map();
const CACHE_TTL = 5 * 60 * 1000;

class WeatherService {
  static _getCacheKey(type, city, country) {
    return `${type}:${city.toLowerCase()}:${(country || '').toLowerCase()}`;
  }

  static _getFromCache(key) {
    const entry = cache.get(key);
    if (entry && Date.now() - entry.timestamp < CACHE_TTL) {
      return entry.data;
    }
    cache.delete(key);
    return null;
  }

  static _setCache(key, data) {
    cache.set(key, { data, timestamp: Date.now() });
  }

  /**
   * Get current weather for a city
   * @param {string} city
   * @param {string} countryCode - ISO 3166 country code (optional)
   * @returns {Object} - Normalized weather data
   */
  static async getCurrentWeather(city, countryCode) {
    try {
      if (!process.env.OPENWEATHER_API_KEY) {
        throw new AppError('OpenWeather API key not configured', 500, 'WEATHER_CONFIG_ERROR');
      }

      const cacheKey = WeatherService._getCacheKey('current', city, countryCode);
      const cached = WeatherService._getFromCache(cacheKey);
      if (cached) return cached;

      const query = countryCode ? `${city},${countryCode}` : city;
      const response = await axios.get('https://api.openweathermap.org/data/2.5/weather', {
        params: {
          q: query,
          appid: process.env.OPENWEATHER_API_KEY,
          units: 'metric',
        },
        timeout: 8000,
      });

      const data = response.data;
      const result = {
        city: data.name,
        country: data.sys.country,
        temperature: Math.round(data.main.temp),
        feelsLike: Math.round(data.main.feels_like),
        tempMin: Math.round(data.main.temp_min),
        tempMax: Math.round(data.main.temp_max),
        humidity: data.main.humidity,
        description: data.weather[0].description,
        icon: data.weather[0].icon,
        iconUrl: `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`,
        windSpeed: data.wind.speed,
        visibility: data.visibility,
        clouds: data.clouds.all,
        sunrise: new Date(data.sys.sunrise * 1000).toISOString(),
        sunset: new Date(data.sys.sunset * 1000).toISOString(),
      };

      WeatherService._setCache(cacheKey, result);

      logger.info('Current weather fetched', { city, country: countryCode });
      return result;
    } catch (error) {
      if (error instanceof AppError) throw error;
      if (error.response?.status === 404) {
        throw new AppError(`City "${city}" not found`, 404, 'CITY_NOT_FOUND');
      }
      logger.error('Weather fetch failed', { error: error.message });
      throw new AppError('Failed to fetch weather data', 500, 'WEATHER_FETCH_ERROR');
    }
  }

  /**
   * Get 5-day / 3-hour forecast
   * @param {string} city
   * @param {string} countryCode
   * @returns {Object} - Forecast data grouped by day
   */
  static async getForecast(city, countryCode) {
    try {
      if (!process.env.OPENWEATHER_API_KEY) {
        throw new AppError('OpenWeather API key not configured', 500, 'WEATHER_CONFIG_ERROR');
      }

      const cacheKey = WeatherService._getCacheKey('forecast', city, countryCode);
      const cached = WeatherService._getFromCache(cacheKey);
      if (cached) return cached;

      const query = countryCode ? `${city},${countryCode}` : city;
      const response = await axios.get('https://api.openweathermap.org/data/2.5/forecast', {
        params: {
          q: query,
          appid: process.env.OPENWEATHER_API_KEY,
          units: 'metric',
        },
        timeout: 8000,
      });

      const data = response.data;

      // Group by day
      const dailyMap = {};
      for (const item of data.list) {
        const date = item.dt_txt.split(' ')[0];
        if (!dailyMap[date]) {
          dailyMap[date] = {
            date,
            temps: [],
            descriptions: [],
            icons: [],
            humidity: [],
            wind: [],
          };
        }
        dailyMap[date].temps.push(item.main.temp);
        dailyMap[date].descriptions.push(item.weather[0].description);
        dailyMap[date].icons.push(item.weather[0].icon);
        dailyMap[date].humidity.push(item.main.humidity);
        dailyMap[date].wind.push(item.wind.speed);
      }

      // Summarize each day
      const forecast = Object.values(dailyMap).map((day) => ({
        date: day.date,
        tempMin: Math.round(Math.min(...day.temps)),
        tempMax: Math.round(Math.max(...day.temps)),
        tempAvg: Math.round(day.temps.reduce((a, b) => a + b, 0) / day.temps.length),
        humidity: Math.round(day.humidity.reduce((a, b) => a + b, 0) / day.humidity.length),
        windSpeed: +(day.wind.reduce((a, b) => a + b, 0) / day.wind.length).toFixed(1),
        description: WeatherService._mostCommon(day.descriptions),
        icon: WeatherService._mostCommon(day.icons),
        iconUrl: `https://openweathermap.org/img/wn/${WeatherService._mostCommon(day.icons)}@2x.png`,
      }));

      // Generate packing suggestions based on weather
      const packingSuggestions = WeatherService._getPackingSuggestions(forecast);

      const result = {
        city: data.city.name,
        country: data.city.country,
        forecast,
        packingSuggestions,
      };

      WeatherService._setCache(cacheKey, result);

      logger.info('Weather forecast fetched', { city, country: countryCode, days: forecast.length });
      return result;
    } catch (error) {
      if (error instanceof AppError) throw error;
      if (error.response?.status === 404) {
        throw new AppError(`City "${city}" not found`, 404, 'CITY_NOT_FOUND');
      }
      logger.error('Forecast fetch failed', { error: error.message });
      throw new AppError('Failed to fetch weather forecast', 500, 'FORECAST_FETCH_ERROR');
    }
  }

  /**
   * Get the most common element in an array
   * @private
   */
  static _mostCommon(arr) {
    const freq = {};
    let maxCount = 0;
    let maxItem = arr[0];
    for (const item of arr) {
      freq[item] = (freq[item] || 0) + 1;
      if (freq[item] > maxCount) {
        maxCount = freq[item];
        maxItem = item;
      }
    }
    return maxItem;
  }

  /**
   * Generate packing suggestions based on weather forecast
   * @private
   */
  static _getPackingSuggestions(forecast) {
    const suggestions = new Set();
    for (const day of forecast) {
      // Temperature-based
      if (day.tempMin < 10) suggestions.add('🧥 Warm jacket');
      if (day.tempMin < 5) suggestions.add('🧤 Gloves & scarf');
      if (day.tempMax > 28) suggestions.add('🧴 Sunscreen');
      if (day.tempMax > 25) suggestions.add('🕶️ Sunglasses');
      if (day.tempMax > 30) suggestions.add('🧢 Hat for sun protection');

      // Weather condition-based
      const desc = day.description.toLowerCase();
      if (desc.includes('rain') || desc.includes('drizzle')) {
        suggestions.add('☂️ Umbrella');
        suggestions.add('🧥 Waterproof jacket');
      }
      if (desc.includes('snow')) {
        suggestions.add('🥾 Waterproof boots');
        suggestions.add('🧤 Warm gloves');
      }
      if (desc.includes('clear') || desc.includes('sun')) {
        suggestions.add('🧴 Sunscreen');
      }

      // Wind-based
      if (day.windSpeed > 8) suggestions.add('🧥 Windbreaker');
    }

    // Always suggest
    suggestions.add('💧 Water bottle');
    suggestions.add('🔌 Travel adapter');

    return Array.from(suggestions);
  }
}

module.exports = WeatherService;
