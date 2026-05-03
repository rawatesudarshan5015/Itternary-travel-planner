/**
 * AI Service - Google Gemini API Integration
 * Path: services/aiService.js
 * Generates AI-powered travel itinerary suggestions
 */

const { GoogleGenerativeAI } = require('@google/generative-ai');
const { AppError } = require('../utils/errorHandler');
const logger = require('../utils/logger');

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

class AIService {
  /**
   * Generate a full day-by-day itinerary for a trip
   * @param {Object} tripData - Trip details
   * @returns {Array} - Suggested itinerary items
   */
  static async generateItinerary(tripData) {
    try {
      if (!process.env.GEMINI_API_KEY) {
        throw new AppError('Gemini API key not configured', 500, 'AI_CONFIG_ERROR');
      }

      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

      const destinations = tripData.destinations
        .map((d) => `${d.name}, ${d.country}`)
        .join('; ');

      const duration = tripData.duration || 1;
      const budget = tripData.budget?.total || 0;
      const currency = tripData.budget?.currency || 'USD';
      const tripType = tripData.tripType || 'solo';

      // Build existing activities context
      let existingContext = '';
      if (tripData.itineraryItems && tripData.itineraryItems.length > 0) {
        const existing = tripData.itineraryItems
          .map((item) => `Day ${item.day}: ${item.activity} (${item.category})`)
          .join('\n');
        existingContext = `\n\nThe traveler already has these activities planned:\n${existing}\nPlease suggest DIFFERENT activities that complement the existing ones.`;
      }

      const prompt = `You are an expert travel planner. Generate a detailed day-by-day itinerary for a trip with these details:

Destination(s): ${destinations}
Duration: ${duration} days
Budget: ${budget} ${currency} (total for the trip)
Trip Type: ${tripType}
${existingContext}

Generate exactly ${Math.min(duration, 7)} days of activities (max 7 days). For each day, suggest 3-5 activities.

IMPORTANT: Respond ONLY with valid JSON, no other text. Use this exact format:
[
  {
    "day": 1,
    "activities": [
      {
        "time": "09:00",
        "activity": "Activity name",
        "description": "2-3 sentence description of the activity",
        "location": "Specific location/address",
        "duration": 120,
        "category": "activity",
        "estimatedCost": 25,
        "tips": "Optional travel tip"
      }
    ]
  }
]

Rules:
- "time" must be in HH:MM 24-hour format
- "duration" is in minutes
- "category" must be one of: transport, accommodation, activity, dining, shopping, other
- "estimatedCost" in ${currency}
- Keep total daily costs within budget/days ratio
- Include a mix of categories each day (at least 1 dining + 2 activities)
- Use real, well-known places and restaurants
- Order activities by time logically
- Consider travel time between locations`;

      logger.info('Generating AI itinerary', {
        destinations,
        duration,
        budget,
        tripType,
      });

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      // Parse JSON from response (handle markdown code blocks)
      const parsed = AIService._parseJsonResponse(text);

      // Flatten into itinerary items format matching Trip schema
      const suggestions = [];
      for (const day of parsed) {
        for (const act of day.activities) {
          suggestions.push({
            day: day.day,
            time: act.time || '09:00',
            activity: act.activity,
            description: act.description || '',
            location: act.location || '',
            duration: act.duration || 60,
            category: AIService._validateCategory(act.category),
            estimatedCost: act.estimatedCost || 0,
            tips: act.tips || '',
          });
        }
      }

      logger.info('AI itinerary generated', {
        totalSuggestions: suggestions.length,
        days: parsed.length,
      });

      return suggestions;
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('AI itinerary generation failed', { error: error.message });
      throw new AppError(
        'Failed to generate AI itinerary. Please try again.',
        500,
        'AI_GENERATION_ERROR'
      );
    }
  }

  /**
   * Generate quick activity suggestions for a specific destination/category
   * @param {Object} params - { destination, category, budget, currency }
   * @returns {Array} - Suggested activities
   */
  static async suggestActivities({ destination, category, budget, currency = 'USD' }) {
    try {
      if (!process.env.GEMINI_API_KEY) {
        throw new AppError('Gemini API key not configured', 500, 'AI_CONFIG_ERROR');
      }

      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

      const categoryFilter = category ? `Focus on "${category}" type activities.` : '';
      const budgetFilter = budget ? `Each activity should cost under ${budget} ${currency}.` : '';

      const prompt = `You are an expert travel planner. Suggest 6 unique activities for a traveler visiting ${destination}.
${categoryFilter}
${budgetFilter}

IMPORTANT: Respond ONLY with valid JSON, no other text. Use this exact format:
[
  {
    "activity": "Activity name",
    "description": "2-3 sentence description",
    "location": "Specific location",
    "duration": 90,
    "category": "activity",
    "estimatedCost": 20,
    "tips": "Helpful travel tip"
  }
]

Rules:
- "duration" is in minutes
- "category" must be one of: transport, accommodation, activity, dining, shopping, other
- Use real, well-known places
- Provide diverse suggestions`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      const parsed = AIService._parseJsonResponse(text);

      const suggestions = parsed.map((act) => ({
        activity: act.activity,
        description: act.description || '',
        location: act.location || '',
        duration: act.duration || 60,
        category: AIService._validateCategory(act.category),
        estimatedCost: act.estimatedCost || 0,
        tips: act.tips || '',
      }));

      logger.info('AI activity suggestions generated', {
        destination,
        count: suggestions.length,
      });

      return suggestions;
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('AI activity suggestion failed', { error: error.message });
      throw new AppError(
        'Failed to generate activity suggestions. Please try again.',
        500,
        'AI_SUGGESTION_ERROR'
      );
    }
  }

  /**
   * Generate a full, detailed smart plan
   * @param {Object} params - { destination, startDate, endDate, budget, currency, tripType, preferences }
   * @returns {Object} - Generated trip with itinerary
   */
  static async generateSmartPlan({ destination, startDate, endDate, budget, currency, tripType, preferences }) {
    try {
      if (!process.env.GEMINI_API_KEY) {
        throw new AppError('Gemini API key not configured', 500, 'AI_CONFIG_ERROR');
      }

      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

      // Calculate duration
      const start = new Date(startDate);
      const end = new Date(endDate);
      const duration = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) || 1;

      const prompt = `You are an elite travel concierge. Generate a world-class "Smart Plan" itinerary.

Destination: ${destination}
Dates: ${startDate} to ${endDate} (${duration} days)
Budget: ${budget} ${currency} (TOTAL for the whole trip)
Trip Type: ${tripType}
User Preferences: ${preferences || 'None specified. Surprise me with a mix of icons and hidden gems.'}

REQUIREMENTS:
1. Day-Wise Plan: Provide a logical, efficient route for each day.
2. Hidden Gems: At least 30% of suggestions must be "Hidden Gems" (unique, less touristy, high value).
3. Budget Optimization: Since the budget is ${budget} ${currency}, structure the plan to be "Budget Friendly" yet premium in experience.
4. Variety: Include a mix of: Cultural, Adventure, Relaxation, and Gastronomy.

IMPORTANT: Respond ONLY with valid JSON.
Format:
{
  "title": "A creative title for the trip",
  "description": "An inspiring 2-sentence summary",
  "itinerary": [
    {
      "day": 1,
      "activities": [
        {
          "time": "09:00",
          "activity": "Activity Name",
          "description": "Why it's great, specific details, and why it fits the user's personality.",
          "location": "Specific area/address",
          "duration": 120,
          "category": "activity",
          "estimatedCost": 20,
          "isHiddenGem": true,
          "tips": "Pro-tip (e.g., specific dish to try, best photo spot)"
        }
      ]
    }
  ]
}

Rules:
- "category" must be: transport, accommodation, activity, dining, shopping, other.
- "estimatedCost" in ${currency}.
- Ensure the plan is localized to ${destination}.`;

      logger.info('Generating AI Smart Plan', { destination, duration, budget, preferences });

      const result = await model.generateContent(prompt);
      const text = result.response.text();
      const parsed = AIService._parseJsonResponse(text);

      // Map to schema-friendly format
      const items = [];
      parsed.itinerary.forEach(day => {
        day.activities.forEach(act => {
          items.push({
            day: day.day,
            time: act.time,
            activity: act.activity,
            description: `${act.isHiddenGem ? '💎 [HIDDEN GEM] ' : ''}${act.description}`,
            location: act.location,
            duration: act.duration,
            category: AIService._validateCategory(act.category),
            cost: act.estimatedCost || 0,
            notes: act.tips || ''
          });
        });
      });

      return {
        title: parsed.title,
        description: parsed.description,
        itineraryItems: items,
        duration,
        destinations: [{ name: destination, country: '' }] // Country to be parsed if possible
      };
    } catch (error) {
      if (error.message?.includes('429') || error.message?.includes('quota')) {
        logger.warn('Gemini Rate Limit Exceeded', { destination });
        throw new AppError('AI Rate Limit Exceeded. The free tier quota has been reached. Please wait a minute and try again, or try a smaller trip duration.', 429, 'AI_QUOTA_ERROR');
      }
      logger.error('Smart Plan generation failed', { error: error.message });
      throw new AppError('Failed to generate your Smart Plan. Please refine your inputs and try again.', 500, 'AI_SMART_PLAN_ERROR');
    }
  }

  /**
   * Parse JSON from Gemini response (handles markdown code blocks)
   * @private
   */
  static _parseJsonResponse(text) {
    try {
      // Clean text of potential markdown garbage
      const cleaned = text.replace(/```json/g, '').replace(/```/g, '').trim();
      return JSON.parse(cleaned);
    } catch (e) {
      // Try finding JSON array/object in the text if standard parse fails
      const jsonStart = text.indexOf('{');
      const jsonEnd = text.lastIndexOf('}') + 1;
      if (jsonStart !== -1 && jsonEnd !== -1) {
        try {
          return JSON.parse(text.substring(jsonStart, jsonEnd));
        } catch (innerE) {
          throw new Error('AI response was invalid JSON');
        }
      }
      throw new Error('Could not parse AI response');
    }
  }

  /**
   * Validate category against allowed values
   * @private
   */
  static _validateCategory(category) {
    const validCategories = ['transport', 'accommodation', 'activity', 'dining', 'shopping', 'other'];
    return validCategories.includes(category) ? category : 'activity';
  }
}

module.exports = AIService;
