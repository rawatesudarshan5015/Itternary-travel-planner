# Phase 3: Troubleshooting & Common Issues

## API Issues

### 1. "Trip not found" Error (404)
**Symptoms:**
- GET /api/trips/:id returns 404
- Error: "Trip not found"

**Causes:**
- Trip ID doesn't exist in database
- Wrong ObjectId format
- Trip was deleted
- User doesn't have permission

**Solutions:**
```bash
# Verify trip exists
db.trips.findOne({_id: ObjectId("60d5ec49c1234567890abcde")})

# Check trip owner
db.trips.findOne({_id: ObjectId("..."), userId: ObjectId("...")})

# List user's trips
db.trips.find({userId: ObjectId("user-id")})
```

---

### 2. "Unauthorized" Error (401)
**Symptoms:**
- API returns 401 Unauthorized
- All routes fail with auth error

**Causes:**
- Missing Authorization header
- Invalid/expired token
- Token format incorrect

**Solutions:**
```javascript
// Check token format
const token = "Bearer eyJhbGciOiJIUzI1NiIs..."  // ✅ Correct
const token = "eyJhbGciOiJIUzI1NiIs..."         // ❌ Missing "Bearer"

// Verify header
headers: {
  'Authorization': 'Bearer ' + token  // ✅ Correct
}

// Check token in localStorage
console.log(localStorage.getItem('token'))

// Re-login to get new token
window.location.href = '/auth/login'
```

---

### 3. "Forbidden" Error (403)
**Symptoms:**
- Can view trip but can't edit or delete
- Error: "Access denied"

**Causes:**
- Not trip owner
- Not a collaborator
- Authorization check failed

**Solutions:**
```javascript
// Verify you're the trip owner
GET /api/trips/:id
// Check if userId matches your ID in the response

// For collaborators
POST /api/trips/:id/collaborators
// Must be trip owner to add collaborators
```

---

### 4. Validation Error (400)
**Symptoms:**
- POST/PUT returns 400 Bad Request
- Error includes validation details

**Common Validation Issues:**

a) **Invalid Date Format**
```javascript
// ❌ Wrong
{ startDate: "06/01/2024" }

// ✅ Correct
{ startDate: "2024-06-01" }  // ISO format YYYY-MM-DD
```

b) **End Date Before Start Date**
```javascript
// ❌ Wrong
{ startDate: "2024-06-10", endDate: "2024-06-01" }

// ✅ Correct
{ startDate: "2024-06-01", endDate: "2024-06-10" }
```

c) **Missing Required Fields**
```javascript
// ❌ Wrong - missing title
POST /api/trips
{ startDate: "2024-06-01", endDate: "2024-06-10" }

// ✅ Correct
POST /api/trips
{
  title: "My Trip",
  startDate: "2024-06-01",
  endDate: "2024-06-10"
}
```

d) **Invalid Currency**
```javascript
// ❌ Wrong
{ currency: "INVALID" }

// ✅ Correct (one of: USD, EUR, GBP, JPY, INR, AUD, CAD, CHF)
{ currency: "USD" }
```

e) **Invalid Activity Day**
```javascript
// ❌ Wrong
{ day: 15, ... }  // Trip is only 10 days

// ✅ Correct
{ day: 5, ... }   // Day between 1 and trip duration
```

---

## Frontend Issues

### 1. Blank Trip List
**Symptoms:**
- /trips page shows empty list
- No trips displayed even after creation

**Causes:**
- API error silently failing
- Wrong page parameter
- Filter is too restrictive

**Solutions:**
```javascript
// Check console for errors
console.error('API Error:', error)

// Clear filters
GET /api/trips  // without filters

// Check localStorage
console.log(localStorage.getItem('trips'))

// Verify auth token
const token = localStorage.getItem('token')
```

---

### 2. Form Won't Submit
**Symptoms:**
- Click submit, nothing happens
- No loading state

**Causes:**
- Validation errors not displayed
- Missing required fields
- Network error

**Solutions:**
```javascript
// Check form validation
const errors = validateForm(formData)
console.log(errors)

// Verify API endpoint
console.log('Posting to:', `/api/trips`)

// Check network tab
// Look for failed requests in DevTools
```

---

### 3. Changes Not Saved
**Symptoms:**
- Update trip but changes don't appear
- Edit form resets to old values

**Causes:**
- API request failed silently
- Query cache not updated
- Wrong trip ID

**Solutions:**
```javascript
// Force refresh
window.location.reload()

// Clear query cache (if using React Query)
queryClient.invalidateQueries(['trips'])

// Check API response
console.log('Response:', response.data)

// Verify trip ID
console.log('Editing trip:', tripId)
```

---

## Database Issues

### 1. Trip Data Missing
**Symptoms:**
- Trip deleted unexpectedly
- Activities missing from itinerary
- Fields showing as null/undefined

**Causes:**
- Accidental deletion
- Database migration issue
- Query filter too restrictive

**Solutions:**
```javascript
// Check trip exists
db.trips.findOne({_id: ObjectId("trip-id")})

// List all trips
db.trips.find({}).limit(10)

// Check itinerary items
db.trips.findOne({_id: ObjectId("...")}, {itineraryItems: 1})
```

---

### 2. Duplicate Trips
**Symptoms:**
- Same trip appears multiple times
- Conflicting data between copies

**Causes:**
- Double-submit on form
- Accidental multiple POST requests
- Network timeout retry

**Solutions:**
```javascript
// Disable submit button after click
<button disabled={isLoading}>Submit</button>

// Deduplicate in database
db.trips.deleteOne({_id: ObjectId("duplicate-id")})

// Check for duplicates
db.trips.aggregate([
  {$group: {_id: "$title", count: {$sum: 1}}},
  {$match: {count: {$gt: 1}}}
])
```

---

## Performance Issues

### 1. Slow Trip List Loading
**Symptoms:**
- Takes 5+ seconds to load trips
- Page becomes unresponsive

**Causes:**
- Loading too many trips at once
- Missing database indexes
- Network latency

**Solutions:**
```javascript
// Use pagination
GET /api/trips?page=1&limit=10

// Verify database indexes
db.trips.getIndexes()

// Monitor API response time
console.time('fetch')
const res = await fetch('/api/trips')
console.timeEnd('fetch')
```

---

### 2. Memory Leak
**Symptoms:**
- App gets slower over time
- Browser tab uses more RAM
- Eventually crashes

**Causes:**
- Unsaved search queries
- Event listeners not cleaned up
- Large arrays in state

**Solutions:**
```javascript
// Clean up on unmount
useEffect(() => {
  return () => {
    // Cleanup code
    subscription.unsubscribe()
  }
}, [])

// Limit array size
const trips = allTrips.slice(
  (page - 1) * 10,
  page * 10
)
```

---

## Authentication Issues

### 1. Token Expired
**Symptoms:**
- Works initially, then "Unauthorized" errors
- Need to re-login frequently

**Causes:**
- Token expires after 7 days (default)
- Clock skew between client and server

**Solutions:**
```javascript
// Refresh token on error
if (error.status === 401) {
  await refreshToken()
  retry()
}

// Extend token life in backend
// Change JWT_EXPIRY in env

// Check token expiration
const decoded = jwt.decode(token)
console.log('Expires at:', new Date(decoded.exp * 1000))
```

---

### 2. Can't Login
**Symptoms:**
- Login button does nothing
- Google popup doesn't appear

**Causes:**
- Google OAuth not configured
- Wrong Google Client ID
- Incorrect redirect URI

**Solutions:**
```javascript
// Verify Google credentials
echo $GOOGLE_CLIENT_ID
echo $GOOGLE_CLIENT_SECRET

// Check Google Console settings
// Authorized redirect URIs must match
// http://localhost:3000/auth/callback

// Test OAuth flow
console.log('Starting OAuth...')
window.location.href = `https://accounts.google.com/o/oauth2/v2/auth?...`
```

---

## Deployment Issues

### 1. API Not Reachable from Frontend
**Symptoms:**
- CORS error
- "Cannot reach backend"

**Causes:**
- Wrong API URL in .env
- Backend not running
- CORS headers missing

**Solutions:**
```javascript
// Check API URL
console.log(process.env.NEXT_PUBLIC_API_BASE_URL)

// Verify backend running
curl http://localhost:5000/api/trips

// Check CORS headers
app.use(cors({
  origin: process.env.FRONTEND_URL,
  credentials: true
}))
```

---

### 2. Files Missing After Deploy
**Symptoms:**
- Routes return 404 on deployed server
- Assets not loading

**Causes:**
- .env file not uploaded
- Build step failed
- Wrong build output

**Solutions:**
```bash
# Verify .env exists on server
ls -la backend/.env

# Check build output
npm run build
ls -la dist/

# Check deployment logs
heroku logs --tail

# Redeploy
git push heroku main
```

---

## Quick Debugging Checklist

### Before Contacting Support

- [ ] Check browser console for errors
- [ ] Open Network tab and check API responses
- [ ] Verify authorization header in requests
- [ ] Check .env variables are set
- [ ] Try clearing cache/localStorage
- [ ] Restart backend server
- [ ] Refresh frontend page
- [ ] Check MongoDB connection
- [ ] Verify data in database
- [ ] Check recent code changes

### Information to Provide

1. **Error Message** - Full error text
2. **Steps to Reproduce** - Exact steps
3. **Environment** - Browser, OS, Node version
4. **Browser Console** - Screenshot of error
5. **Network Response** - Status code and body
6. **Recent Changes** - What you modified

---

## Getting Help

### Check These First

1. **Backend Logs**
   ```bash
   npm run start
   # Look for error messages
   ```

2. **Frontend Console**
   - F12 → Console tab
   - Look for red errors

3. **Network Requests**
   - F12 → Network tab
   - Check API request/response

4. **Database**
   ```bash
   # Check MongoDB Atlas
   # View Collections → inspect documents
   ```

5. **Documentation**
   - Check PHASE_3_TRIP_MANAGEMENT.md
   - Check PHASE_3_QUICK_REFERENCE.md
   - Check PROJECT_GUIDE.md

### Debug Mode

```javascript
// Enable debug logging
localStorage.setItem('debug', 'true')

// In code
if (localStorage.getItem('debug')) {
  console.log('Debug:', data)
}
```

### Common Command Reference

```bash
# Backend
npm install              # Install dependencies
npm run start           # Start server
npm run dev            # Dev with auto-reload

# Frontend
npm install             # Install dependencies
npm run dev            # Dev server
npm run build          # Production build

# Database
mongo                   # Connect to MongoDB
db.trips.find()        # List all trips
db.trips.drop()        # Clear trips collection
```

---

## Still Stuck?

1. **Restart everything**
   - Kill all terminals
   - Clear browser cache
   - Restart MongoDB
   - Start fresh

2. **Check git log**
   - See recent commits
   - Identify what changed
   - Revert if needed

3. **Test with curl/Postman**
   - Bypass frontend complexity
   - Test API directly

4. **Read the error carefully**
   - Most errors are descriptive
   - Check the exact message
   - Google the error

5. **Small test case**
   - Isolate the problem
   - Test minimal example
   - Gradually add complexity

---

**Remember:** Most issues have a simple solution. Take a step back, restart, and try again!
