/**
 * Weather Widget Component
 * Path: components/WeatherWidget.jsx
 * Displays current weather and 5-day forecast for a destination
 */

import { useEffect, useState } from 'react';
import axiosInstance from '../utils/axiosInstance';

const WEATHER_GRADIENTS = {
  clear: 'from-amber-400 via-orange-400 to-yellow-300',
  clouds: 'from-gray-400 via-slate-400 to-gray-300',
  rain: 'from-blue-500 via-slate-500 to-gray-400',
  drizzle: 'from-blue-400 via-gray-400 to-slate-300',
  thunderstorm: 'from-purple-600 via-slate-700 to-gray-800',
  snow: 'from-blue-100 via-white to-gray-200',
  mist: 'from-gray-300 via-slate-200 to-gray-100',
  default: 'from-blue-400 via-indigo-400 to-purple-400',
};

function getGradient(description) {
  if (!description) return WEATHER_GRADIENTS.default;
  const desc = description.toLowerCase();
  for (const [key, gradient] of Object.entries(WEATHER_GRADIENTS)) {
    if (desc.includes(key)) return gradient;
  }
  return WEATHER_GRADIENTS.default;
}

function getDayName(dateStr) {
  const date = new Date(dateStr);
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  if (date.toDateString() === today.toDateString()) return 'Today';
  if (date.toDateString() === tomorrow.toDateString()) return 'Tomorrow';
  return date.toLocaleDateString('en-US', { weekday: 'short' });
}

export default function WeatherWidget({ city, country }) {
  const [current, setCurrent] = useState(null);
  const [forecast, setForecast] = useState(null);
  const [packingSuggestions, setPackingSuggestions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showPacking, setShowPacking] = useState(false);

  useEffect(() => {
    if (city) {
      fetchWeather();
    }
  }, [city, country]);

  const fetchWeather = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const params = { city };
      if (country) params.country = country;

      const [currentRes, forecastRes] = await Promise.all([
        axiosInstance.get('/api/weather/current', { params }),
        axiosInstance.get('/api/weather/forecast', { params }),
      ]);

      setCurrent(currentRes.data.data);
      setForecast(forecastRes.data.data.forecast);
      setPackingSuggestions(forecastRes.data.data.packingSuggestions || []);
    } catch (err) {
      setError('Unable to load weather data');
      console.error('Weather fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  if (!city) return null;

  if (isLoading) {
    return (
      <div className="bg-white rounded-2xl shadow-lg p-6 animate-pulse">
        <div className="h-5 bg-gray-100 rounded-full w-32 mb-4" />
        <div className="h-12 bg-gray-100 rounded-xl w-24 mb-3" />
        <div className="h-4 bg-gray-50 rounded-full w-40 mb-6" />
        <div className="flex gap-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex-1 h-20 bg-gray-50 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-2xl shadow-lg p-6 border border-red-100">
        <h3 className="text-lg font-bold text-gray-900 mb-2">🌤️ Weather</h3>
        <p className="text-red-500 text-sm">{error}</p>
        <button
          onClick={fetchWeather}
          className="mt-2 text-blue-600 text-sm font-medium hover:text-blue-700"
        >
          Try again
        </button>
      </div>
    );
  }

  if (!current) return null;

  const gradient = getGradient(current.description);
  const isLightBg = current.description?.toLowerCase().includes('snow') ||
                     current.description?.toLowerCase().includes('mist');

  return (
    <div className="rounded-2xl shadow-lg overflow-hidden">
      {/* Current Weather */}
      <div className={`bg-gradient-to-br ${gradient} p-6 relative overflow-hidden`}>
        {/* Decorative circles */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-8 translate-x-8" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full translate-y-6 -translate-x-6" />

        <div className="relative z-10">
          <h3 className={`text-sm font-semibold mb-1 ${isLightBg ? 'text-gray-700' : 'text-white/80'}`}>
            🌤️ Weather in {current.city}
          </h3>

          <div className="flex items-center gap-4 mb-3">
            <img
              src={current.iconUrl}
              alt={current.description}
              className="w-16 h-16 drop-shadow-lg"
            />
            <div>
              <div className={`text-5xl font-bold ${isLightBg ? 'text-gray-900' : 'text-white'}`}>
                {current.temperature}°
              </div>
              <p className={`capitalize text-sm ${isLightBg ? 'text-gray-600' : 'text-white/90'}`}>
                {current.description}
              </p>
            </div>
          </div>

          <div className={`grid grid-cols-3 gap-3 text-sm ${isLightBg ? 'text-gray-700' : 'text-white/90'}`}>
            <div className="bg-white/15 rounded-lg px-3 py-2 text-center backdrop-blur-sm">
              <p className="text-xs opacity-80">Feels Like</p>
              <p className="font-bold">{current.feelsLike}°</p>
            </div>
            <div className="bg-white/15 rounded-lg px-3 py-2 text-center backdrop-blur-sm">
              <p className="text-xs opacity-80">Humidity</p>
              <p className="font-bold">{current.humidity}%</p>
            </div>
            <div className="bg-white/15 rounded-lg px-3 py-2 text-center backdrop-blur-sm">
              <p className="text-xs opacity-80">Wind</p>
              <p className="font-bold">{current.windSpeed} m/s</p>
            </div>
          </div>
        </div>
      </div>

      {/* 5-Day Forecast */}
      {forecast && forecast.length > 0 && (
        <div className="bg-white p-5">
          <h4 className="text-sm font-semibold text-gray-500 mb-3 uppercase tracking-wide">
            5-Day Forecast
          </h4>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {forecast.slice(0, 5).map((day, idx) => (
              <div
                key={idx}
                className="flex-1 min-w-[70px] text-center p-3 rounded-xl bg-gray-50 hover:bg-indigo-50 transition-colors"
              >
                <p className="text-xs text-gray-500 font-medium">
                  {getDayName(day.date)}
                </p>
                <img
                  src={day.iconUrl}
                  alt={day.description}
                  className="w-10 h-10 mx-auto"
                />
                <div className="text-sm">
                  <span className="font-bold text-gray-900">{day.tempMax}°</span>
                  <span className="text-gray-400 mx-0.5">/</span>
                  <span className="text-gray-500">{day.tempMin}°</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Packing Suggestions */}
      {packingSuggestions.length > 0 && (
        <div className="bg-white border-t border-gray-100 px-5 pb-5">
          <button
            onClick={() => setShowPacking(!showPacking)}
            className="text-sm text-indigo-600 font-medium hover:text-indigo-700 transition-colors flex items-center gap-1 w-full py-2"
          >
            🎒 Packing Suggestions
            <span className={`transform transition-transform ${showPacking ? 'rotate-180' : ''}`}>
              ▼
            </span>
          </button>
          {showPacking && (
            <div className="flex flex-wrap gap-2 mt-1">
              {packingSuggestions.map((item, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-full text-sm font-medium"
                >
                  {item}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
