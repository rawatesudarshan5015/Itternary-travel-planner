# Phase 3: Quick Reference Guide

## What We Built

**Trip Management CRUD System** - Complete Create, Read, Update, Delete functionality for planning trips with itineraries and budgets.

## Quick Start

### 1. Create a Trip
```javascript
POST /api/trips
{
  title: "Paris Trip",
  startDate: "2024-06-01",
  endDate: "2024-06-10",
  budget: 3000,
  currency: "USD"
}
```

### 2. Add Activities to Itinerary
```javascript
POST /api/trips/:tripId/itinerary
{
  day: 1,
  time: "09:00",
  activity: "Visit Eiffel Tower",
  category: "activity",
  cost: 15
}
```

### 3. View Trip Details
```javascript
GET /api/trips/:tripId
```

### 4. Update Trip Status
```javascript
PUT /api/trips/:tripId
{
  status: "ongoing",
  budget: { spent: 1500 }
}
```

### 5. Delete Activity
```javascript
DELETE /api/trips/:tripId/itinerary/:itemId
```

## Database Schema

```javascript
Trip {
  title, description, coverImage,
  startDate, endDate,
  destinations: [{
    name, country, coordinates,
    placeId, days
  }],
  budget: { currency, total, spent, remaining },
  itineraryItems: [{
    day, time, activity, location, duration,
    category, cost, notes, completed
  }],
  travelers: [{ userId, name, role }],
  status: "planning|upcoming|ongoing|completed",
  visibility: "private|friends|public",
  tripType: "solo|couple|family|group|business",
  tags, isArchived,
  createdAt, updatedAt
}
```

## API Endpoints Summary

**Trip Operations:**
| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | /api/trips | Create new trip |
| GET | /api/trips | List all user trips |
| GET | /api/trips/:id | Get trip details |
| PUT | /api/trips/:id | Update trip |
| DELETE | /api/trips/:id | Delete trip |
| GET | /api/trips/stats | Get trip statistics |

**Itinerary Operations:**
| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | /api/trips/:id/itinerary | Add activity |
| PUT | /api/trips/:id/itinerary/:itemId | Update activity |
| DELETE | /api/trips/:id/itinerary/:itemId | Delete activity |

**Collaboration:**
| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | /api/trips/:id/collaborators | Add collaborator |

## Frontend Pages

| Page | Route | Purpose |
|------|-------|---------|
| Trips List | /trips | View all trips |
| Create Trip | /trips/create | Create new trip |
| Trip Details | /trips/[id] | View trip info & itinerary |
| Edit Trip | /trips/[id]/edit | Edit details & add activities |

## Common API Responses

**Success Response:**
```json
{
  "success": true,
  "data": { Trip object },
  "error": null
}
```

**Error Response:**
```json
{
  "success": false,
  "data": null,
  "error": "Error message"
}
```

**List Response:**
```json
{
  "success": true,
  "data": [Trip, Trip, Trip],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 45,
    "pages": 5
  },
  "error": null
}
```

## Activity Categories

- `activity` - Sightseeing, tours, etc.
- `accommodation` - Hotels, hostels, stays
- `dining` - Restaurants, cafes, meals
- `transport` - Flights, trains, buses, cars
- `shopping` - Shopping, markets
- `other` - Miscellaneous

## Trip Status Values

- `planning` - Trip is being planned
- `upcoming` - Trip starts soon
- `ongoing` - Trip is currently happening
- `completed` - Trip has ended
- `cancelled` - Trip cancelled

## Visibility Options

- `private` - Only owner can see
- `friends` - Only owner and collaborators can see
- `public` - All authenticated users can view

## Trip Type Values

- `solo` - Solo traveler
- `couple` - Two people
- `family` - Family trip
- `group` - Group of people
- `business` - Business trip

## Supported Currencies

USD, EUR, GBP, JPY, INR, AUD, CAD, CHF

## Authentication

All requests require:
```
Authorization: Bearer {jwt_token}
```

Get token from login/signup response (Phase 2).

## Pagination

List requests support pagination:
```
GET /api/trips?page=1&limit=10&status=upcoming
```

- `page` - Page number (default: 1)
- `limit` - Items per page (default: 10, max: 50)
- `status` - Filter by status
- `visibility` - Filter by visibility

## Authorization

- **Trip Owner**: Can view, update, delete, add collaborators
- **Collaborator**: Can view, add items
- **Public Visitor**: Can only view public trips

## Input Validation

**Trip Creation:**
- `title` - Required, min 3 chars
- `startDate` - Required, ISO format
- `endDate` - Required, must be after startDate
- `budget` - Positive number
- `currency` - Valid currency code

**Itinerary Item:**
- `day` - Required, 1-31
- `activity` - Required, min 3 chars
- `duration` - Positive number (minutes)
- `cost` - Non-negative number
- `category` - One of the valid categories

## Error Codes

| Status | Meaning |
|--------|---------|
| 200 | Success |
| 201 | Created |
| 400 | Bad request (validation error) |
| 401 | Unauthorized (no token) |
| 403 | Forbidden (no permission) |
| 404 | Not found |
| 500 | Server error |

## Development Workflow

1. **Create Trip** → /api/trips (POST)
2. **List Trips** → /api/trips (GET)
3. **View Trip** → /api/trips/:id (GET)
4. **Add Activity** → /api/trips/:id/itinerary (POST)
5. **Edit Activity** → /api/trips/:id/itinerary/:itemId (PUT)
6. **Update Trip** → /api/trips/:id (PUT)
7. **Delete Activity** → /api/trips/:id/itinerary/:itemId (DELETE)
8. **Delete Trip** → /api/trips/:id (DELETE)

## Frontend Component Structure

```
/pages/trips
├── index.jsx           (List page)
├── create.jsx          (Create trip)
└── [id]
    ├── index.jsx       (View details)
    └── edit.jsx        (Edit trip & add items)

/components
├── TripCard            (Card in list)
├── TripForm            (Reusable form)
├── ItineraryList       (Timeline display)
├── ItineraryItemForm   (Activity form)
└── BudgetProgress      (Budget visualization)
```

## Tips for Testing

```bash
# Using curl
TOKEN="your-jwt-token-here"

# Create trip
curl -X POST http://localhost:5000/api/trips \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"Test","startDate":"2024-06-01","endDate":"2024-06-10","budget":1000}'

# Get trip
curl http://localhost:5000/api/trips/trip-id \
  -H "Authorization: Bearer $TOKEN"

# List trips
curl "http://localhost:5000/api/trips?status=planning" \
  -H "Authorization: Bearer $TOKEN"
```

## Performance Notes

- Trips are paginated (default: 10 per page)
- MongoDB indexes on userId, status, dates
- Geospatial index for destination coordinates
- Auto-calculated fields (duration, remaining budget)

## What's Next (Phase 4)

- AI-powered itinerary suggestions (Gemini)
- Weather forecasts for destinations
- Google Maps integration
- Destination recommendations
- Advanced expense analytics
- Real-time collaborative editing
