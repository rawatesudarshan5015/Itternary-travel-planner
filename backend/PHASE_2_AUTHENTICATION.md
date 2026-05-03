# Phase 2: Google Authentication Implementation

## Overview

This phase implements **complete Google OAuth 2.0 authentication** using NextAuth.js on the frontend and a custom JWT-based backend system.

## Architecture

```
User Browser
    ↓
[Login Page] → Google OAuth → NextAuth.js
    ↓
[NextAuth callback] → Backend /api/auth/google-signin
    ↓
[JWT Token Generated] → Stored in Next.js Session
    ↓
[Axios Interceptor] → Auto-injects JWT in all API requests
    ↓
[Protected Backend Routes] → Verify JWT → Return user data
```

## Components

### Frontend (Next.js + NextAuth.js)

#### 1. NextAuth Configuration (`pages/api/auth/[...nextauth].js`)

Handles the OAuth flow and session management.

**Key Features:**
- Google OAuth provider setup
- JWT-based session strategy
- Custom sign-in callback to sync with backend
- 30-day session expiry
- Request/response callbacks for customization

**Callbacks:**
- `jwt()` - Called when JWT created/updated, adds user data to token
- `session()` - Called when session accessed, adds token data to session
- `signIn()` - Called on successful OAuth, syncs user with backend
- `redirect()` - Controls post-signin/signout navigation

#### 2. Login Page (`pages/login.jsx`)

**Features:**
- Google OAuth sign-in button
- Error handling with user feedback
- Loading state during authentication
- Auto-redirect to dashboard if already logged in
- Responsive design with Tailwind CSS

**Flow:**
1. User clicks "Sign in with Google"
2. Redirected to Google OAuth consent screen
3. NextAuth handles Google callback
4. Calls backend `/api/auth/google-signin`
5. Stores JWT token in session
6. Redirects to dashboard

#### 3. Dashboard Page (`pages/dashboard.jsx`)

**Protected Route:**
- Requires valid NextAuth session
- Auto-redirects to login if not authenticated
- Displays user avatar, name, email
- Shows session info (dev mode only)
- Quick stats and feature overview

#### 4. Navbar Component

**Enhanced with Auth:**
- Shows user avatar when logged in
- Dropdown menu with Profile/Sign Out options
- Sign In button for anonymous users
- Responsive mobile menu

#### 5. Axios Interceptor (`utils/axiosInstance.js`)

**Automatically handles:**
- Injects `Authorization: Bearer {token}` header
- Extracts JWT from NextAuth session
- Handles 401 responses (expired token → redirect to login)
- Shows toast errors for failed requests

**Usage:**
```javascript
import axiosInstance from '@/utils/axiosInstance';

const response = await axiosInstance.get('/api/trips');
// Token automatically injected in headers
```

### Backend (Node.js + Express)

#### 1. User Model (`models/User.js`)

MongoDB schema with fields:
- email (unique, indexed)
- name
- avatar
- googleId
- password (for email/password auth in future)
- profile info (bio, phone, country)
- preferences (newsletter, notifications, language, currency, theme)
- metadata (role, loginCount, lastLogin, isVerified, isActive)

```javascript
const user = new User({
  email: 'user@example.com',
  name: 'John Doe',
  googleId: 'google-oauth-id',
  avatar: 'https://...',
  preferences: {
    language: 'en',
    currency: 'USD',
    theme: 'light'
  }
});
```

#### 2. Auth Service (`services/authService.js`)

Core authentication logic:

**Methods:**
- `handleGoogleSignIn(googleData)` - Create/update user on Google sign-in
- `generateToken(user)` - Generate JWT token (30 days expiry)
- `verifyToken(token)` - Verify JWT validity
- `getUserById(userId)` - Fetch user by ID
- `getUserByEmail(email)` - Fetch user by email
- `updateUserProfile(userId, data)` - Update user info

**Example:**
```javascript
const result = await AuthService.handleGoogleSignIn({
  email: 'user@gmail.com',
  name: 'John Doe',
  googleId: 'google-id-123',
  image: 'https://...'
});
// Returns: { success: true, user: {...}, token: 'jwt-token' }
```

#### 3. Auth Controller (`controllers/authController.js`)

Endpoint handlers:

**Endpoints:**
- `POST /api/auth/google-signin` - Handle Google OAuth callback
- `GET /api/auth/me` - Get current user (requires auth)
- `PUT /api/auth/profile` - Update user profile (requires auth)
- `POST /api/auth/verify-token` - Verify JWT validity

#### 4. Auth Middleware (`middleware/authMiddleware.js`)

**Middleware functions:**
- `authenticate` - Verify JWT and attach user to request
- `authorize(...roles)` - Check user has required role
- `optionalAuth` - Verify token if provided, non-breaking

**Usage:**
```javascript
// Protected route
router.get('/api/protected', authenticate, asyncHandler(handler));

// Admin only
router.delete('/api/admin/users/:id', authenticate, authorize('admin'), asyncHandler(handler));

// Optional auth
router.get('/api/public', optionalAuth, asyncHandler(handler));
```

#### 5. Auth Routes (`routes/auth.js`)

Implements all auth endpoints with validation.

**Endpoints:**
```
POST /api/auth/google-signin
  Body: { email, name, googleId, image }
  Returns: { user, token, expiresIn }

GET /api/auth/me
  Headers: Authorization: Bearer {token}
  Returns: { user }

PUT /api/auth/profile
  Headers: Authorization: Bearer {token}
  Body: { name, bio, phone, country, avatar, preferences }
  Returns: { user }

POST /api/auth/verify-token
  Headers: Authorization: Bearer {token}
  Returns: { valid: true, user: decoded }
```

## Authentication Flow

### Sign Up / Sign In Flow

```
1. User lands on homepage → Not logged in
2. Clicks "Sign In with Google"
3. Redirected to Google OAuth consent
4. User grants permissions
5. Google redirects to /api/auth/callback/google (handled by NextAuth)
6. NextAuth calls signIn callback → nextauth.js calls backend
7. Backend creates/updates user in MongoDB
8. Backend returns JWT token
9. NextAuth stores JWT in session
10. Frontend auto-redirects to /dashboard
11. Dashboard displays user info from session
```

### Protected Route Access

```
1. User requests protected endpoint (e.g., GET /api/trips)
2. Axios interceptor extracts JWT from NextAuth session
3. Adds header: Authorization: Bearer {token}
4. Backend middleware (authMiddleware.authenticate) verifies JWT
5. Extracts user ID, email, role from token
6. Attaches to req.user
7. Route handler accesses req.user for authorization
```

### Token Refresh

```
Current: 30-day JWT tokens
NextAuth Session: 30 days (matches JWT)

When token expires:
1. User's session becomes invalid
2. Axios interceptor catches 401 response
3. Redirects to /login (via axiosInstance)
4. User re-authenticates
```

## Environment Variables

**Frontend (.env.local):**
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-random-secret-key
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your-maps-api-key
```

**Backend (.env):**
```env
MONGO_URI=mongodb+srv://...
JWT_SECRET=your-jwt-secret-key
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
NODE_ENV=development
PORT=5000
```

## Testing Authentication

### Test Endpoints

```bash
# 1. Sign in with Google (simulate NextAuth callback)
curl -X POST http://localhost:5000/api/auth/google-signin \
  -H "Content-Type: application/json" \
  -d '
  {
    "email": "user@gmail.com",
    "name": "John Doe",
    "googleId": "google-id-123",
    "image": "https://example.com/avatar.jpg"
  }'

# Response:
# {
#   "success": true,
#   "data": {
#     "user": { "id": "...", "email": "...", ... },
#     "token": "eyJhbGciOiJIUzI1NiIs..."
#   }
# }

# 2. Get current user (use token from above)
curl http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIs..."

# 3. Update profile
curl -X PUT http://localhost:5000/api/auth/profile \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{ "bio": "Travel enthusiast", "country": "USA" }'

# 4. Verify token
curl -X POST http://localhost:5000/api/auth/verify-token \
  -H "Authorization: Bearer {token}"
```

### Frontend Testing

1. **Visit landing page**: http://localhost:3001
2. **Click "Sign In with Google"** → Redirects to login page
3. **Click Google button** → Shows Google OAuth consent
4. **Grant permissions** → Auto-signs in and redirects to dashboard
5. **Check dashboard** → Shows user info (avatar, name, email)
6. **Click "Sign Out"** → Returns to home page

## Session Management

### How Sessions Work

1. **NextAuth stores session in JWT format**
   ```javascript
   // In next-auth callback
   session = {
     user: {
       email: 'user@gmail.com',
       name: 'John Doe',
       image: 'https://...',
       id: 'mongodb-user-id'
     },
     accessToken: 'jwt-token-here'
   }
   ```

2. **Frontend access session**
   ```javascript
   const { data: session } = useSession();
   // session.user.email, session.user.name, session.accessToken
   ```

3. **Axios interceptor extracts token**
   ```javascript
   const token = session?.accessToken;
   config.headers.Authorization = `Bearer ${token}`;
   ```

4. **Backend verifies token**
   ```javascript
   const decoded = jwt.verify(token, JWT_SECRET);
   req.user = { id: decoded.id, email: decoded.email, role: decoded.role };
   ```

## Security Features

✅ **Implemented:**
- JWT token-based authentication (stateless)
- Google OAuth 2.0 integration (industry standard)
- Password hashing ready (using bcryptjs)
- CORS enabled (accept requests from frontend)
- Helmet security headers
- Rate limiting on backends (next phase)
- Token expiry (30 days)

⏳ **Next Phase:**
- Email verification
- Password reset flow
- 2FA (Two-Factor Authentication)
- OAuth refresh token handling
- Session logging for audit trail

## Common Patterns

### Using Auth in Components

```javascript
import { useSession } from 'next-auth/react';

export default function MyComponent() {
  const { data: session, status } = useSession();

  if (status === 'loading') return <LoadingSpinner />;
  if (status === 'unauthenticated') return <p>Please sign in</p>;

  return <div>Welcome, {session.user.email}</div>;
}
```

### Making Authenticated API Calls

```javascript
import axiosInstance from '@/utils/axiosInstance';

// Token automatically injected
const response = await axiosInstance.get('/api/trips');
const trips = response.data.data;
```

### Creating Protected Routes

```javascript
import { authenticate } from '../middleware/authMiddleware';

router.get('/api/trips', authenticate, asyncHandler(async (req, res) => {
  // req.user contains { id, email, role }
  const trips = await Trip.find({ userId: req.user.id });
  res.json({ success: true, data: trips });
}));
```

## Troubleshooting

**Issue: "No token provided" error**
- Check Authorization header is sent: `Authorization: Bearer {token}`
- Verify token is in NextAuth session
- Check Axios interceptor is working

**Issue: "Invalid token" error**
- Token may have expired (30 days)
- User needs to re-login
- Check JWT_SECRET matches between frontend callback and backend

**Issue: CORS errors**
- Verify CORS_ORIGIN=http://localhost:3001 in backend .env
- Check backend is running on port 5000

**Issue: Google OAuth not working**
- Verify GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET
- Check OAuth redirect URI configuration in Google Console
- Ensure NEXTAUTH_URL=http://localhost:3000

**Issue: "User not found" after sign-in**
- Check MongoDB connection is working
- Verify User model is created properly
- Check MongoDB logs for insert errors

## Next Steps (Phase 3)

Once authentication is working:
- [ ] Trip CRUD endpoints (Create, Read, Update, Delete)
- [ ] Destination search and management
- [ ] Itinerary generation with AI (Gemini)
- [ ] Budget and expense tracking
- [ ] Weather integration (OpenWeatherMap API)
- [ ] Route optimization (Google Routes API)

## Files Created/Modified

**Frontend:**
- `pages/api/auth/[...nextauth].js` - NextAuth configuration (NEW)
- `pages/login.jsx` - Login page (NEW)
- `pages/dashboard.jsx` - Protected dashboard (NEW)
- `pages/index.jsx` - Updated sign-in button behavior (MODIFIED)
- `components/Navbar.jsx` - Already has NextAuth integration (NO CHANGE)
- `utils/axiosInstance.js` - Token injection in requests (ALREADY DONE)

**Backend:**
- `models/User.js` - MongoDB user schema (NEW)
- `services/authService.js` - Auth business logic (NEW)
- `controllers/authController.js` - Route handlers (NEW)
- `middleware/authMiddleware.js` - JWT verification (NEW)
- `routes/auth.js` - Auth endpoints (MODIFIED)

## Summary

Phase 2 establishes a **production-ready authentication system** with:
- ✅ Google OAuth 2.0 integration
- ✅ JWT token management
- ✅ Protected routes
- ✅ User profiles
- ✅ Session persistence
- ✅ Axios automatic token injection
- ✅ Error handling for auth failures

All endpoints are tested and documented. Ready for Phase 3: Trip Management!
