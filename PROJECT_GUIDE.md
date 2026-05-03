# Itinerary Travel Planner - Complete Project Guide

## Project Overview

**Itinerary** is a full-stack web application for planning and managing travel trips. Users can create trips, plan itineraries, track budgets, and collaborate with others. The platform uses React/Next.js on the frontend and Node.js/Express with MongoDB on the backend.

## Tech Stack

**Frontend:**
- Next.js 14 (React framework)
- Tailwind CSS (styling)
- Axios (HTTP client)
- React Query (data fetching)
- Zustand (state management)

**Backend:**
- Node.js + Express (server)
- MongoDB (database)
- Mongoose (ODM)
- JWT (authentication)
- Joi (validation)

**APIs & Services:**
- Google OAuth (authentication)
- Google Places API (destination search - Phase 4)
- Google Gemini API (AI suggestions - Phase 4)
- OpenWeatherMap API (weather - Phase 4)
- Google Maps API (interactive maps - Phase 4)

## Project Structure

```
Itinerary-travel-planner/
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   └── Trip.js
│   ├── controllers/
│   │   ├── authController.js
│   │   └── tripController.js
│   ├── services/
│   │   ├── authService.js
│   │   └── tripService.js
│   ├── routes/
│   │   ├── auth.js
│   │   └── trips.js
│   ├── middleware/
│   │   └── authentication.js
│   ├── config/
│   │   └── database.js
│   ├── server.js
│   ├── .env
│   └── package.json
│
├── frontend/
│   ├── app/
│   │   ├── layout.js
│   │   ├── page.js
│   │   └── globals.css
│   ├── pages/
│   │   ├── auth/ (login, signup)
│   │   ├── trips/ (list, create, [id], [id]/edit)
│   │   └── profile/
│   ├── components/
│   │   ├── common/
│   │   ├── auth/
│   │   ├── trip/
│   │   └── layout/
│   ├── utils/
│   │   ├── axiosInstance.js
│   │   └── helpers.js
│   ├── public/
│   ├── next.config.js
│   ├── .env.local
│   └── package.json
│
├── PHASE_1_SETUP.md
├── PHASE_2_AUTH.md
├── PHASE_3_TRIP_MANAGEMENT.md
├── PHASE_3_QUICK_REFERENCE.md
└── README.md
```

## Development Phases

### ✅ Phase 1: Project Setup
- Backend server initialization
- Frontend Next.js setup
- MongoDB connection
- Environment variables
- Status: **COMPLETE**

### ✅ Phase 2: Authentication
- User registration & login
- Google OAuth integration
- JWT token generation
- Protected routes
- User profile management
- Status: **COMPLETE**

### ✅ Phase 3: Trip Management CRUD
- Create, read, update, delete trips
- Itinerary planning with daily activities
- Budget tracking
- Trip filtering and pagination
- Collaborator management
- Status: **COMPLETE**

### ⏳ Phase 4: AI & Intelligence (Upcoming)
- Destination search & recommendations (Google Places)
- AI itinerary suggestions (Gemini API)
- Weather forecasts (OpenWeatherMap)
- Expense categorization & analytics
- Real-time collaborative editing

### ⏳ Phase 5: Advanced Features (Future)
- Photo gallery and media management
- Travel tips and local recommendations
- Group voting on activities
- Budget split calculator
- PDF export
- Mobile app

## Environment Setup

### Backend Variables (.env)
```
MONGODB_URI=mongodb+srv://...
JWT_SECRET=your-super-secret-key
PORT=5000
NODE_ENV=development
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
```

### Frontend Variables (.env.local)
```
NEXT_PUBLIC_API_BASE_URL=http://localhost:5000
```

### Future Phase 4 Variables
```
GOOGLE_PLACES_API_KEY=...
GOOGLE_GEMINI_API_KEY=...
OPENWEATHERMAP_API_KEY=...
GOOGLE_MAPS_API_KEY=...
```

## Installation & Running

### Backend Setup
```bash
cd backend
npm install
npm run start
# Server runs on http://localhost:5000
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
# App runs on http://localhost:3000
```

### Database Setup
```bash
# MongoDB Atlas
1. Create account at mongodb.com
2. Create cluster
3. Add user and get connection string
4. Update .env with MONGODB_URI
```

## API Architecture

### Authentication Flow
```
User → Login/Signup → Google OAuth → JWT Token → Protected Routes
```

### Request Pattern
```
Frontend → Axios with Authorization Header → Express Routes
→ Controller → Service → MongoDB → Response
```

### Error Handling
```
Validation Error (400) → Controller
Authorization Error (403) → Middleware
Not Found (404) → Route handler
Server Error (500) → Error handler
```

## Database Models

### User Model
```javascript
{
  // Auth
  googleId: String (unique),
  email: String (unique),
  
  // Profile
  name: String,
  picture: String,
  
  // Preferences
  preferences: {
    currency: String,
    language: String,
    notifications: Boolean
  },
  
  // Metadata
  createdAt: Date,
  updatedAt: Date
}
```

### Trip Model
```javascript
{
  // Ownership
  userId: ObjectId (required),
  
  // Content
  title: String,
  description: String,
  destinations: Array,
  
  // Dates
  startDate: Date,
  endDate: Date,
  duration: Number,
  
  // Budget
  budget: {
    currency: String,
    total: Number,
    spent: Number,
    remaining: Number
  },
  
  // Itinerary
  itineraryItems: [{
    day: Number,
    time: String,
    activity: String,
    category: String,
    cost: Number,
    completed: Boolean
  }],
  
  // Collaboration
  travelers: Array,
  collaborators: [ObjectId],
  
  // Status
  status: String,
  visibility: String,
  isArchived: Boolean,
  
  // Tags
  tags: [String],
  tripType: String,
  
  // Dates
  createdAt: Date,
  updatedAt: Date
}
```

## Frontend Pages & Routes

| Page | Route | Purpose | Status |
|------|-------|---------|--------|
| Home | `/` | Landing page | Phase 1 |
| Login | `/auth/login` | User login | Phase 2 |
| Signup | `/auth/signup` | User registration | Phase 2 |
| Trips | `/trips` | List all trips | Phase 3 |
| Create Trip | `/trips/create` | Create new trip | Phase 3 |
| Trip Details | `/trips/[id]` | View trip & itinerary | Phase 3 |
| Edit Trip | `/trips/[id]/edit` | Edit details & add items | Phase 3 |
| Profile | `/profile` | User settings | Phase 2 |
| Destinations | `/destinations` | Search destinations | Phase 4 |
| Analytics | `/analytics` | Trip analytics | Phase 5 |

## Key Features by Phase

### Phase 1-2: Foundation
- ✅ Responsive UI
- ✅ User authentication
- ✅ Profile management
- ✅ JWT tokens

### Phase 3: Core Trip Management
- ✅ Trip CRUD operations
- ✅ Itinerary planning
- ✅ Budget tracking
- ✅ Activity categorization
- ✅ Trip filtering & search
- ✅ Pagination
- ✅ Collaborator framework

### Phase 4: Intelligence & Integration
- ⏳ AI-powered suggestions
- ⏳ Destination recommendations
- ⏳ Weather integration
- ⏳ Interactive maps
- ⏳ Expense analytics

### Phase 5+: Advanced
- Photo management
- Group collaboration
- Budget splitting
- PDF export
- Mobile app

## API Quick Reference

### Auth Endpoints
```
POST /api/auth/google-signin
POST /api/auth/logout
GET /api/auth/profile
```

### Trip Endpoints
```
GET /api/trips
POST /api/trips
GET /api/trips/:id
PUT /api/trips/:id
DELETE /api/trips/:id
GET /api/trips/stats
```

### Itinerary Endpoints
```
POST /api/trips/:id/itinerary
PUT /api/trips/:id/itinerary/:itemId
DELETE /api/trips/:id/itinerary/:itemId
```

## Development Workflow

1. **Create pages** in `/pages`
2. **Add components** to `/components`
3. **Create routes** in `/routes`
4. **Add controllers** in `/controllers`
5. **Add services** in `/services`
6. **Update database** models in `/models`
7. **Test API** with curl or Postman
8. **Test UI** in browser

## Testing the Application

### Manual Testing Steps

**Create Trip:**
1. Login
2. Go to /trips
3. Click "Create Trip"
4. Fill form and submit
5. Verify trip appears in list

**Add Activity:**
1. Go to trip details
2. Click "Edit"
3. Add activity form
4. Submit
5. Activity appears in itinerary

**Budget Tracking:**
1. View trip details
2. See budget progress bar
3. Add activities with costs
4. Verify remaining budget updates

## Performance Considerations

- MongoDB indexes on frequently queried fields
- Pagination for large lists
- Auto-calculated fields (duration, budget)
- Lazy loading for images
- CSS minification (Tailwind)
- API response compression

## Security Best Practices

✅ **Implemented:**
- JWT authentication
- Owner-only authorization checks
- Input validation (Joi)
- MongoDB injection prevention
- CORS protection
- Secure password storage (future)

## Common Issues & Solutions

### MongoDB Connection Failed
- Check MONGODB_URI in .env
- Verify IP whitelist in MongoDB Atlas
- Check network connectivity

### Authentication Issues
- Clear cookies/localStorage
- Verify JWT_SECRET matches
- Check token expiration
- Verify Google OAuth credentials

### API Not Found Errors
- Check route path matches
- Verify middleware order
- Check Express app routing
- Enable CORS if cross-origin

## Next Steps

1. **Finish Phase 3** - Trip management working end-to-end
2. **Start Phase 4** - Add AI suggestions and integrations
3. **Test thoroughly** - Unit and integration tests
4. **Deploy** - Backend (Heroku/Railway) + Frontend (Vercel)
5. **Mobile** - React Native version (Phase 5)

## Resources

- [Next.js Docs](https://nextjs.org/docs)
- [Express Docs](https://expressjs.com)
- [MongoDB Docs](https://docs.mongodb.com)
- [Tailwind CSS](https://tailwindcss.com)
- [JWT Docs](https://jwt.io)

## Contributing

1. Create branch for feature
2. Implement feature with tests
3. Update documentation
4. Create pull request
5. Code review
6. Merge to main

## License

MIT License - Free to use and modify

## Contact & Support

For issues: Create GitHub issue
For questions: Check documentation
For ideas: Create discussion

---

**Last Updated:** Phase 3 Complete (Trip Management)
**Next Milestone:** Phase 4 (AI Features & Integrations)
