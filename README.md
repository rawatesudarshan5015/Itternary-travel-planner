# Itinerary Travel Planner

A modern AI-powered travel planning application that generates smart, day-wise itineraries using Google Places API and Gemini AI, with interactive maps, budget tracking, and weather forecasts.

## 🌟 Features

- **Google OAuth Authentication** — Sign in securely with Google
- **AI Itinerary Generation** — Automatic day-wise plans using Gemini 1.5 Flash
- **Real Place Integration** — Suggestions sourced from Google Places API
- **Interactive Maps** — View destinations with routes and travel times
- **Budget Tracking** — Monitor expenses by category in real-time
- **Weather Integration** — Daily forecasts for each destination
- **Route Optimization** — Minimize travel distance between attractions
- **Offline Support** — View itineraries when offline
- **Responsive Design** — Works seamlessly on mobile, tablet, and desktop

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | Next.js (React/JSX) + Tailwind CSS |
| **Backend** | Node.js + Express |
| **Database** | MongoDB + Mongoose |
| **Authentication** | NextAuth.js + Google OAuth 2.0 |
| **Maps** | Google Maps API + Google Places API |
| **AI** | Google Gemini API (gemini-1.5-flash) |
| **Weather** | OpenWeatherMap API (optional) |
| **HTTP Client** | Axios |
| **Containerization** | Docker + Docker Compose |

## 📋 Project Structure

```
itinerary-planner/
├── backend/                    # Express server
│   ├── controllers/            # Request handlers
│   ├── routes/                 # API route definitions
│   ├── models/                 # MongoDB Mongoose schemas
│   ├── services/               # Business logic (Places, Gemini, etc.)
│   ├── middleware/             # Auth, validation, error handling
│   ├── utils/                  # Helpers (logger, constants, error handlers)
│   ├── .env.example            # Environment template
│   ├── server.js               # Express app entry point
│   ├── package.json
│   └── Dockerfile
│
├── frontend/                   # Next.js app
│   ├── pages/                  # Page routes
│   │   └── api/                # NextAuth.js auth routes
│   ├── components/             # React components
│   ├── services/               # API client services
│   ├── hooks/                  # Custom React hooks
│   ├── utils/                  # Helpers (axios, auth, constants)
│   ├── styles/                 # Global stylesheets
│   ├── .env.local.example      # Environment template
│   ├── package.json
│   ├── tailwind.config.js
│   ├── next.config.js
│   └── Dockerfile
│
├── .github/
│   └── workflows/              # CI/CD pipelines
│
├── docker-compose.yml          # Local dev orchestration
├── .gitignore
├── README.md                   # This file
└── package.json                # Root workspace package (optional)
```

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18+ ([download](https://nodejs.org/))
- **Docker & Docker Compose** ([download](https://www.docker.com/products/docker-desktop))
- **Git** ([download](https://git-scm.com/))
- **MongoDB** (included in Docker, or MongoDB Atlas account for cloud)

### Quick Start (Docker – Recommended)

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/itinerary-travel-planner.git
   cd itinerary-travel-planner
   ```

2. **Copy environment templates**
   ```bash
   # Backend
   cp backend/.env.example backend/.env

   # Frontend
   cp frontend/.env.local.example frontend/.env.local
   ```

3. **Fill in API keys** (see [API Keys](#-api-keys) section below)
   ```bash
   # Edit backend/.env and frontend/.env.local with your keys
   ```

4. **Start services with Docker Compose**
   ```bash
   docker-compose up
   ```

5. **Access the application**
   - **Frontend:** http://localhost:3000
   - **Backend API:** http://localhost:5000
   - **MongoDB:** localhost:27017 (admin/password)

6. **Stop services**
   ```bash
   docker-compose down
   ```

### Local Development (Without Docker)

If you prefer to run services locally without Docker:

1. **Start MongoDB** (using Docker only)
   ```bash
   docker run -d -p 27017:27017 -e MONGO_INITDB_ROOT_USERNAME=admin -e MONGO_INITDB_ROOT_PASSWORD=password mongo:6.3
   ```

2. **Backend Setup**
   ```bash
   cd backend
   npm install
   cp .env.example .env
   # Edit .env and set MONGO_URI (local mode):
   # MONGO_URI=mongodb://admin:password@localhost:27017/itinerary?authSource=admin
   npm run dev
   ```

3. **Frontend Setup** (in another terminal)
   ```bash
   cd frontend
   npm install
   cp .env.local.example .env.local
   # Edit .env.local with your API keys
   npm run dev
   ```

4. **Access the application**
   - Frontend: http://localhost:3000
   - Backend: http://localhost:5000

## 🔑 API Keys

This project requires free or paid API keys from Google. Here's how to set them up:

### Google Cloud Console Setup

1. **Go to** [Google Cloud Console](https://console.cloud.google.com/)
2. **Create a new project** or select existing one
3. **Enable these APIs:**
   - Google Maps Platform
   - Google Places API
   - Google Gemini API (Generative AI API)

4. **Create OAuth 2.0 Credentials:**
   - Go to "Credentials" > "Create Credentials" > "OAuth Client ID"
   - Choose "Web Application"
   - Set Authorized redirect URIs:
     - `http://localhost:3000/api/auth/callback/google` (development)
     - `https://yourdomain.com/api/auth/callback/google` (production)
   - Save `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`

5. **Create API Keys** for Maps, Places, and Gemini:
   - Go to "Credentials" > "Create Credentials" > "API Key"
   - Restrict to appropriate API (Maps, Places, Generative AI)
   - Use these in `.env` and `.env.local`

### Environment Variables Checklist

**Backend (.env):**
- [ ] `MONGO_URI` — MongoDB connection string
- [ ] `JWT_SECRET` — Random string (use `openssl rand -base64 32`)
- [ ] `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`
- [ ] `GEMINI_API_KEY`
- [ ] `GOOGLE_PLACES_API_KEY`
- [ ] `GOOGLE_MAPS_API_KEY`

**Frontend (.env.local):**
- [ ] `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`
- [ ] `NEXTAUTH_SECRET` (use `openssl rand -base64 32`)
- [ ] `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`

## 📚 API Endpoints

All endpoints require JWT authentication (except `/api/auth/token`).

### Authentication
- `POST /api/auth/token` — Exchange Google session for JWT

### Trips
- `POST /api/trips` — Create trip
- `GET /api/trips` — List user's trips
- `GET /api/trips/:id` — Get trip details
- `PUT /api/trips/:id` — Update trip
- `DELETE /api/trips/:id` — Delete trip

### Destinations
- `POST /api/destinations` — Add destination
- `GET /api/destinations?tripId=...` — List destinations for trip
- `PUT /api/destinations/:id` — Update destination
- `DELETE /api/destinations/:id` — Remove destination

### Itineraries
- `POST /api/itinerary/generate?tripId=...` — Generate AI itinerary
- `GET /api/itinerary/:tripId` — Fetch generated itinerary

### Budget & Expenses
- `POST /api/expenses` — Log expense
- `GET /api/expenses?tripId=...` — Get trip expenses
- `GET /api/expenses/summary?tripId=...` — Get budget summary
- `DELETE /api/expenses/:id` — Delete expense

### Weather (Optional)
- `GET /api/weather?lat=...&lng=...&date=...` — Get weather forecast

### Maps (Optional)
- `POST /api/itinerary/:tripId/optimize` — Optimize route order

See [API Documentation](./API_DOCS.md) for detailed request/response examples.

## 🧪 Testing

### Run Tests
```bash
# Backend unit tests
cd backend && npm test

# Frontend component tests
cd frontend && npm test

# End-to-end tests (Playwright)
npm run test:e2e
```

### Build & Lighthouse
```bash
# Build frontend
cd frontend && npm run build

# Run lighthouse audit
npm run lighthouse
```

## 📦 Deployment

### Deploy Backend
- **Option 1:** [Render](https://render.com/) (easy, free tier)
- **Option 2:** [Railway](https://railway.app/)
- **Option 3:** [Heroku](https://www.heroku.com/)

### Deploy Frontend
- **Option 1:** [Vercel](https://vercel.com/) (optimized for Next.js, recommended)
- **Option 2:** [Netlify](https://www.netlify.com/)

### Deploy Database
- **MongoDB Atlas** ([free tier](https://www.mongodb.com/cloud/atlas)): 512 MB storage, perfect for MVP

### Deployment Checklist
- [ ] Set `NODE_ENV=production`
- [ ] Update all API URLs to production domains
- [ ] Configure CORS on backend for frontend domain
- [ ] Set strong `JWT_SECRET` and `NEXTAUTH_SECRET` (production values)
- [ ] Enable HTTPS/SSL
- [ ] Set up monitoring/logging (Sentry, Datadog, etc.)
- [ ] Monitor API costs (Gemini, Places, Maps)

## 🐛 Troubleshooting

### MongoDB Connection Issues
**Error:** `MongooseError: Cannot connect to MongoDB`

**Solutions:**
- Ensure MongoDB is running: `docker ps` (should show mongo container)
- Check `MONGO_URI` in `.env` — verify username/password
- Try restarting Docker: `docker-compose restart mongo`

### JWT Errors
**Error:** `Unauthorized: Invalid token`

**Solutions:**
- Ensure `JWT_SECRET` matches between backend and frontend
- Check token hasn't expired (default 7 days)
- Clear browser cookies: DevTools > Application > Cookies > Delete all

### Google OAuth Issues
**Error:** `Redirect URI mismatch`

**Solutions:**
- Verify `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are correct
- Add redirect URI in Google Cloud Console: `http://localhost:3000/api/auth/callback/google`
- Ensure `NEXTAUTH_URL=http://localhost:3000` in frontend

### Gemini API Errors
**Error:** `API quota exceeded` or `Invalid API key`

**Solutions:**
- Verify `GEMINI_API_KEY` is correct
- Check API is enabled in Google Cloud Console
- Ensure API key has permissions for Generative AI API
- Monitor API usage in Google Cloud Console

### Map Not Loading
**Error:** Map shows gray area or "Oops! Something went wrong"

**Solutions:**
- Verify `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` in `.env.local`
- Ensure Maps API is enabled in Google Cloud Console
- Check API key restrictions (should allow Web)

## 📖 Implementation Phases

This project is built in 10 phases for incremental development:

1. **Phase 0:** DevOps & Local Setup ✅
2. **Phase 1:** Project Scaffolding
3. **Phase 1.5:** Error Handling & Validation
4. **Phase 2:** Google Authentication
5. **Phase 3:** Trip Management (CRUD)
6. **Phase 4:** Destination Management
7. **Phase 5:** Map Integration
8. **Phase 6:** AI Itinerary Generator
9. **Phase 7:** Budget Tracker
10. **Phase 8:** Weather Integration
11. **Phase 9:** Route Optimization
12. **Phase 9.5:** Analytics & Offline Access
13. **Phase 10:** UI Polish & Launch

See [IMPLEMENTATION_PLAN.md](./IMPLEMENTATION_PLAN.md) for detailed phase breakdown.

## 📊 Architecture & Best Practices

- **Error Handling:** Standardized API response format (success/error/data)
- **Logging:** Structured logging with Winston (backend) + Sentry (frontend)
- **Database:** Proper indexing for performance
- **Security:** JWT auth, HTTPS, CORS, secure headers
- **Performance:** Service worker offline support, code splitting, lazy loading
- **Testing:** Unit tests, component tests, E2E tests
- **CI/CD:** GitHub Actions for automated testing and deployment

See [ARCHITECTURE.md](./ARCHITECTURE.md) for detailed patterns and conventions.

## 🤝 Contributing

1. **Fork** the repository
2. **Create** a feature branch: `git checkout -b feature/your-feature`
3. **Commit** changes: `git commit -m "Add your feature"`
4. **Push** branch: `git push origin feature/your-feature`
5. **Open** a Pull Request

### Code Style
- Use ESLint for backend (Node.js)
- Use Prettier for formatting (both frontend & backend)
- Follow naming conventions: camelCase for variables, PascalCase for components/classes

## 📄 License

MIT License — see [LICENSE](./LICENSE) for details

## 💬 Support & Contact

- **Issues:** [GitHub Issues](https://github.com/yourusername/itinerary-travel-planner/issues)
- **Email:** [contact@example.com](mailto:contact@example.com)
- **Discord:** [Join our community](https://discord.gg/yourserver)

## 🎉 Acknowledgments

- [Google Cloud APIs](https://cloud.google.com/apis) for Maps, Places, and Gemini
- [Next.js](https://nextjs.org/) and [Express.js](https://expressjs.com/) communities
- [MongoDB](https://www.mongodb.com/) for database
- [OpenWeatherMap](https://openweathermap.org/) for weather data

---

**Happy traveling! 🗺️✈️**
