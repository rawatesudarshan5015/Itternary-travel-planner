# Phase 3: Trip Management CRUD Implementation

## Overview

This phase implements **complete Trip Management functionality** with full CRUD operations (Create, Read, Update, Delete) for trips and itinerary items. Users can now create trips, plan itineraries, track budgets, and manage multiple destinations.

## Architecture

```
Frontend Pages
├── /trips - List all trips (with filters)
├── /trips/create - Create new trip
├── /trips/[id] - View trip details
└── /trips/[id]/edit - Edit trip & add activities

Backend API
├── GET /api/trips - List user's trips (paginated)
├── POST /api/trips - Create new trip
├── GET /api/trips/:id - Get trip details
├── PUT /api/trips/:id - Update trip
├── DELETE /api/trips/:id - Delete trip
├── POST /api/trips/:id/itinerary - Add activity
├── PUT /api/trips/:id/itinerary/:itemId - Update activity
├── DELETE /api/trips/:id/itinerary/:itemId - Delete activity
├── POST /api/trips/:id/collaborators - Add collaborator
└── GET /api/trips/stats - Trip statistics
```

## Database Schema

### Trip Model (`models/Trip.js`)

**Core Fields:**
```javascript
{
  userId: ObjectId,           // Trip owner
  title: String,              // Trip name
  description: String,        // Trip details
  coverImage: String,         // Trip thumbnail URL
  
  // Destination Info
  destinations: [{
    name: String,
    country: String,
    coordinates: { type: Point, coordinates: [lng, lat] },
    placeId: String,          // Google Place ID
    days: Number
  }],
  
  // Dates
  startDate: Date,
  endDate: Date,
  duration: Number,           // Auto-calculated in days
  
  // Budget
  budget: {
    currency: String,         // e.g., "USD"
    total: Number,
    spent: Number,
    remaining: Number         // Auto-calculated
  },
  
  // Itinerary Items
  itineraryItems: [{
    day: Number,              // 1, 2, 3, ...
    time: String,             // "09:00"
    activity: String,         // Activity name
    description: String,
    location: String,
    duration: Number,         // Minutes
    category: String,         // activity, accommodation, dining, etc.
    cost: Number,
    notes: String,
    completed: Boolean
  }],
  
  // Collaboration
  travelers: [{
    userId: ObjectId,
    name: String,
    role: "organizer" | "participant"
  }],
  collaborators: [ObjectId],
  
  // Status
  status: "planning" | "upcoming" | "ongoing" | "completed" | "cancelled",
  visibility: "private" | "friends" | "public",
  isArchived: Boolean,
  
  // Metadata
  tags: [String],
  tripType: "solo" | "couple" | "family" | "group" | "business",
  createdAt: Date,
  updatedAt: Date
}
```

**Auto-Calculated Fields:**
- `duration` - Calculated from startDate and endDate
- `budget.remaining` - `total - spent`

## Backend Implementation

### Trip Service (`services/tripService.js`)

**Key Methods:**
- `createTrip(userId, tripData)` - Create new trip
- `getUserTrips(userId, options)` - Fetch trips with pagination & filters
- `getTripById(tripId, userId)` - Get specific trip (with auth check)
- `updateTrip(tripId, userId, updateData)` - Update trip details
- `deleteTrip(tripId, userId)` - Delete trip
- `addItineraryItem(tripId, userId, itemData)` - Add activity to itinerary
- `updateItineraryItem(tripId, itemId, userId, updateData)` - Update activity
- `addCollaborator(tripId, userId, collaboratorId)` - Add trip collaborator
- `getTripStats(userId)` - Get user's trip statistics

**Authorization Checks:**
- Only trip owner can update/delete trips
- Only trip owner can add collaborators
- Only owner or collaborators can view trip

### Trip Controller (`controllers/tripController.js`)

HTTP request handlers for all trip operations:
- `createTrip()` - POST /api/trips
- `getUserTrips()` - GET /api/trips
- `getTripById()` - GET /api/trips/:id
- `updateTrip()` - PUT /api/trips/:id
- `deleteTrip()` - DELETE /api/trips/:id
- `addItineraryItem()` - POST /api/trips/:id/itinerary
- `updateItineraryItem()` - PUT /api/trips/:id/itinerary/:itemId
- `deleteItineraryItem()` - DELETE /api/trips/:id/itinerary/:itemId
- `addCollaborator()` - POST /api/trips/:id/collaborators
- `getTripStats()` - GET /api/trips/stats

### Trip Routes (`routes/trips.js`)

All routes require authentication via `authMiddleware.authenticate`.

**Request Validation with Joi:**
- Trip creation validates title, dates, budget, etc.
- Itinerary items validate day, activity, duration, cost
- Pagination parameters validated
- MongoDB ObjectId format validated

## Frontend Implementation

### Pages

#### 1. Trips List Page (`pages/trips.jsx`)

**Features:**
- Display all user trips in card grid
- Status-based filtering (Planning, Upcoming, Ongoing, Completed)
- Pagination (10 trips per page)
- Quick actions (View, Edit, Delete)
- Budget progress bar on each card
- Trip status badges with color coding

**API Calls:**
```javascript
GET /api/trips?page=1&limit=10&status=upcoming
```

#### 2. Create Trip Page (`pages/trips/create.jsx`)

**Form Fields:**
- Trip title (required)
- Description
- Start date (required)
- End date (required, must be after start date)
- Budget amount
- Currency selector (USD, EUR, GBP, JPY, INR, AUD, CAD, CHF)
- Trip type (Solo, Couple, Family, Group, Business)
- Visibility (Private, Friends, Public)

**API Call:**
```javascript
POST /api/trips
{
  title: "Summer Europe 2024",
  description: "Amazing European adventure",
  startDate: "2024-06-01",
  endDate: "2024-06-30",
  budget: 5000,
  currency: "USD",
  tripType: "group",
  visibility: "private"
}
```

#### 3. Trip Details Page (`pages/trips/[id].jsx`)

**Displays:**
- Trip title and description
- Dates and duration
- Destinations list
- Full itinerary timeline by day
- Budget overview with progress bar
- Traveler count and activity count
- Quick stats sidebar

**Features:**
- View all itinerary items organized by day
- Delete individual activities
- Edit trip button (redirects to edit page)
- Add activity button (redirects to edit page)

**API Calls:**
```javascript
GET /api/trips/:id  // Fetch trip details
DELETE /api/trips/:id/itinerary/:itemId  // Delete activity
```

#### 4. Edit Trip Page (`pages/trips/[id]/edit.jsx`)

**Two Forms:**

**Form 1: Edit Trip Details**
- Title, description, status
- Budget (total, spent), currency
- Endpoints: PUT /api/trips/:id

**Form 2: Add Itinerary Item**
- Day number (required, 1-31)
- Time (09:00 format)
- Activity name (required)
- Location
- Description
- Duration in minutes
- Category (Activity, Transport, Accommodation, Dining, Shopping, Other)
- Cost
- Notes
- Endpoints: POST /api/trips/:id/itinerary

## API Endpoint Reference

### Trip Endpoints

```bash
# Create trip
POST /api/trips
Content-Type: application/json
Authorization: Bearer {token}
{
  "title": "Paris Trip",
  "description": "Romantic getaway",
  "startDate": "2024-06-01",
  "endDate": "2024-06-10",
  "budget": 3000,
  "currency": "USD",
  "tripType": "couple",
  "visibility": "private"
}
Response: { success, data: Trip, error }

# Get all trips (paginated)
GET /api/trips?page=1&limit=10&status=upcoming&visibility=private
Authorization: Bearer {token}
Response: { success, data: [Trips], pagination: { page, limit, total, pages }, error }

# Get trip details
GET /api/trips/:id
Authorization: Bearer {token}
Response: { success, data: Trip, error }

# Update trip
PUT /api/trips/:id
Authorization: Bearer {token}
{
  "title": "Updated title",
  "status": "ongoing",
  "budget": { "spent": 1500 }
}
Response: { success, data: Trip, error }

# Delete trip
DELETE /api/trips/:id
Authorization: Bearer {token}
Response: { success, data: { message }, error }

# Get trip statistics
GET /api/trips/stats
Authorization: Bearer {token}
Response: { success, data: { upcoming, ongoing, completed, totalBudget }, error }
```

### Itinerary Endpoints

```bash
# Add itinerary item
POST /api/trips/:id/itinerary
Authorization: Bearer {token}
{
  "day": 1,
  "time": "09:00",
  "activity": "Visit Louvre Museum",
  "location": "Paris, France",
  "description": "Explore the world's largest art museum",
  "duration": 180,
  "category": "activity",
  "cost": 25,
  "notes": "Book tickets online in advance"
}
Response: { success, data: Trip, error }

# Update itinerary item
PUT /api/trips/:id/itinerary/:itemId
Authorization: Bearer {token}
{
  "activity": "Updated activity name",
  "cost": 30,
  "completed": true
}
Response: { success, data: Trip, error }

# Delete itinerary item
DELETE /api/trips/:id/itinerary/:itemId
Authorization: Bearer {token}
Response: { success, data: Trip, error }
```

### Collaborator Endpoints

```bash
# Add collaborator to trip
POST /api/trips/:id/collaborators
Authorization: Bearer {token}
{
  "collaboratorId": "507f1f77bcf86cd799439011"
}
Response: { success, data: Trip, error }
```

## Features

### ✅ Implemented

**Trip Management:**
- Create trips with dates and budget
- List trips with pagination and filters
- View detailed trip information
- Edit trip details
- Delete trips
- Auto-calculate trip duration

**Itinerary Planning:**
- Add activities organized by day
- View itinerary timeline
- Update activity details
- Delete activities
- Track cost per activity
- Mark activities as complete

**Budget Tracking:**
- Set total budget
- Track spending
- Calculate remaining budget
- Visual progress bar
- Per-activity cost tracking

**Organization:**
- Filter by status (Planning, Upcoming, Ongoing, Completed)
- Filter by visibility (Private, Friends, Public)
- Tag trips
- Archive trips
- Categorize activities (transport, accommodation, dining, etc.)

**Data Validation:**
- Date range validation (end after start)
- Budget amount validation
- Required field validation
- MongoDB ObjectId validation
- File size limits

**Security:**
- All routes require authentication
- Owner-only edit/delete authorization
- Collaborator permission checking
- Data sanitization

### 🔄 Partially Implemented

- Collaborator management UI (backend ready, frontend to add)
- Real-time activity sharing with collaborators
- Activity sharing/publishing

### ⏳ Coming Soon (Phase 4+)

- Destination search and recommendations
- AI-powered itinerary suggestions (Gemini API)
- Weather integration (OpenWeatherMap)
- Interactive maps (Google Maps)
- Expense categorization and analytics
- Collaborative editing
- Trip template library
- Export itinerary to PDF/ICS

## Usage Example

### Create and View a Trip

```javascript
// Frontend
import axiosInstance from '@/utils/axiosInstance';

// 1. Create trip
const createTrip = async () => {
  const response = await axiosInstance.post('/api/trips', {
    title: 'Japan Adventure',
    startDate: '2024-07-01',
    endDate: '2024-07-07',
    budget: 4000,
    tripType: 'solo'
  });
  const tripId = response.data.data._id;
};

// 2. Fetch trip details
const fetchTrip = async (tripId) => {
  const response = await axiosInstance.get(`/api/trips/${tripId}`);
  console.log(response.data.data);
};

// 3. Add activity
const addActivity = async (tripId) => {
  await axiosInstance.post(`/api/trips/${tripId}/itinerary`, {
    day: 1,
    time: '10:00',
    activity: 'Arrive in Tokyo',
    location: 'Haneda Airport',
    cost: 150
  });
};

// 4. Update trip status
const updateTrip = async (tripId) => {
  await axiosInstance.put(`/api/trips/${tripId}`, {
    status: 'ongoing',
    budget: { spent: 2000 }
  });
};
```

## Authorization Model

```javascript
// Ownership Model
Trip created by User A:
✅ User A can: view, update, delete, add collaborators, add items
❌ User B cannot: view, update, delete

Trip shared with User B (collaborator):
✅ User B can: view, add items
❌ User B cannot: update, delete, manage other collaborators

// Public Visibility
✅ Any authenticated user can: view public trips
❌ Cannot: update, delete, add items
```

## Testing the API

```bash
# 1. Sign in to get token (from Phase 2)
curl -X POST http://localhost:5000/api/auth/google-signin \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@gmail.com",
    "name": "John Doe",
    "googleId": "google-id-123"
  }'

# Get token from response
TOKEN="eyJhbGciOiJIUzI1NiIs..."

# 2. Create a trip
curl -X POST http://localhost:5000/api/trips \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "title": "Summer Vacation",
    "startDate": "2024-06-01",
    "endDate": "2024-06-15",
    "budget": 5000
  }'

# 3. List trips
curl http://localhost:5000/api/trips?status=planning \
  -H "Authorization: Bearer $TOKEN"

# 4. Add activity
curl -X POST http://localhost:5000/api/trips/{trip-id}/itinerary \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "day": 1,
    "time": "10:00",
    "activity": "Check in at hotel",
    "category": "accommodation",
    "cost": 120
  }'
```

## Files Created

**Backend:**
- `models/Trip.js` - Trip MongoDB schema
- `services/tripService.js` - Trip business logic
- `controllers/tripController.js` - Trip route handlers
- `routes/trips.js` - Trip API endpoints

**Frontend:**
- `pages/trips.jsx` - Trips list page
- `pages/trips/create.jsx` - Create trip page
- `pages/trips/[id].jsx` - Trip details page
- `pages/trips/[id]/edit.jsx` - Edit trip page

## Next Steps (Phase 4)

Once trip management is solid:
- Destination search and recommendations
- AI-powered itinerary suggestions
- Weather forecasts for destinations
- Interactive Google Maps integration
- Expense categorization and reports
- Collaborative trip editing
- Rich text editor for descriptions
- Photo gallery for trips

## Performance Optimizations

**Implemented:**
- MongoDB indexing on frequently queried fields
- Geospatial index for destination coordinates
- Pagination for trip lists
- Auto-calculation of computed fields

**Future:**
- Caching trip stats
- Real-time updates with WebSockets
- Search indexing for full-text search
- Image optimization and CDN delivery

## Security Considerations

✅ **Implemented:**
- JWT authentication on all routes
- Owner-only authorization checks
- Input validation with Joi
- MongoDB injection prevention (Mongoose)
- CORS protection

## Summary

Phase 3 provides a **complete trip planning system** with:
- ✅ Full CRUD operations for trips
- ✅ Itinerary planning with daily activities
- ✅ Budget tracking and progress visualization
- ✅ Multi-user collaboration framework
- ✅ Status tracking and filtering
- ✅ Responsive responsive UI
- ✅ Complete API with validation
- ✅ Production-ready authorization

Ready for Phase 4: AI-Powered Features and Integrations!
