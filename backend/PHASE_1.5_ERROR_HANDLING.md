# Phase 1.5: Error Handling & Validation Middleware

## Overview

This phase establishes a **standardized error handling system** and **request validation middleware** for the entire application.

## Architecture

### Error Handling Flow

```
Route Handler → asyncHandler → Throws Error → errorHandler Middleware → Standardized JSON Response
```

### Response Format

**Success Response:**
```json
{
  "success": true,
  "data": {
    "message": "Operation successful",
    "result": {}
  },
  "error": null
}
```

**Error Response:**
```json
{
  "success": false,
  "data": null,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed",
    "details": [
      {
        "field": "email",
        "message": "email must be a valid email",
        "type": "string.email"
      }
    ]
  }
}
```

## Components

### 1. Error Handler Middleware (`middleware/errorHandler.js`)

Catches all errors and returns standardized responses.

**Features:**
- Handles custom `AppError` instances
- Converts Joi validation errors to standard format
- Maps MongoDB errors (duplicate keys, validation)
- Handles JWT errors
- Logs errors with Winston
- Development mode: includes stack traces

**Exported Functions:**
- `errorHandler(err, req, res, next)` - Global error middleware
- `asyncHandler(fn)` - Wrapper for async route handlers

### 2. Validation Middleware (`middleware/validateInput.js`)

Validates incoming requests using Joi schemas.

**Features:**
- Validates `body`, `params`, and `query` separately
- Auto-converts types (string "123" → number 123)
- Removes unknown properties
- Returns all validation errors at once
- Reusable schema definitions

**Exported Functions:**
- `validateInput(schema)` - Middleware factory
- `schemas` - Pre-built common schemas (email, password, pagination, etc.)

## Usage Patterns

### Pattern 1: Simple Route with No Validation

```javascript
const { asyncHandler } = require('../middleware/errorHandler');

router.get('/items', asyncHandler(async (req, res) => {
  const items = await Item.find();
  res.json({
    success: true,
    data: items,
    error: null,
  });
}));
```

### Pattern 2: Route with Body Validation

```javascript
const { validateInput, schemas } = require('../middleware/validateInput');
const { asyncHandler } = require('../middleware/errorHandler');
const Joi = require('joi');

router.post(
  '/items',
  validateInput({
    body: Joi.object({
      name: Joi.string().required(),
      price: Joi.number().positive().required(),
    }),
  }),
  asyncHandler(async (req, res) => {
    const item = await Item.create(req.body);
    res.status(201).json({
      success: true,
      data: item,
      error: null,
    });
  })
);
```

### Pattern 3: Route with Multiple Validations

```javascript
router.put(
  '/items/:id',
  validateInput({
    params: Joi.object({
      id: Joi.string().regex(/^[0-9a-fA-F]{24}$/).required(),
    }),
    body: Joi.object({
      name: Joi.string().optional(),
      price: Joi.number().positive().optional(),
    }),
    query: Joi.object({
      notify: Joi.boolean().default(false),
    }),
  }),
  asyncHandler(async (req, res) => {
    const item = await Item.findByIdAndUpdate(req.params.id, req.body);
    res.json({
      success: true,
      data: item,
      error: null,
    });
  })
);
```

### Pattern 4: Throwing Custom Errors

```javascript
const { AppError } = require('../utils/errorHandler');

router.delete('/items/:id', asyncHandler(async (req, res) => {
  const item = await Item.findById(req.params.id);
  
  if (!item) {
    throw new AppError('Item not found', 404, 'ITEM_NOT_FOUND');
  }
  
  if (item.owner !== req.user.id) {
    throw new AppError('Not authorized', 403, 'FORBIDDEN');
  }
  
  await item.deleteOne();
  res.json({
    success: true,
    data: { message: 'Item deleted' },
    error: null,
  });
}));
```

### Pattern 5: Using Pre-built Schemas

```javascript
router.post(
  '/auth/login',
  validateInput({
    body: schemas.loginCredentials,
  }),
  asyncHandler(async (req, res) => {
    // req.body is guaranteed to have email and password
    const user = await authenticate(req.body.email, req.body.password);
    res.json({
      success: true,
      data: user,
      error: null,
    });
  })
);
```

## Error Types

### AppError (Custom)
Used for application-specific errors.
```javascript
throw new AppError(message, statusCode, errorCode, details);
// Example:
throw new AppError('Insufficient funds', 400, 'INSUFFICIENT_FUNDS', { balance, required });
```

### ValidationError (Custom)
Used for validation failures (alternative to Joi).
```javascript
throw new ValidationError(message, details);
```

### AuthError (Custom)
Used for authentication failures.
```javascript
throw new AuthError(message);
```

### NotFoundError (Custom)
Used for 404 errors.
```javascript
throw new NotFoundError('Resource not found');
```

### Other Errors
Auto-converted by middleware:
- **MongoDB Duplicate Key (11000)**: → 409 Conflict
- **Mongoose Validation**: → 400 Bad Request
- **JWT Invalid/Expired**: → 401 Unauthorized
- **Generic Error**: → 500 Internal Server Error

## Testing

The app includes test endpoints to verify error handling:

```bash
# Test 1: Success response
curl http://localhost:5000/api/test/success

# Test 2: Validation error
curl -X POST http://localhost:5000/api/test/validation-error \
  -H "Content-Type: application/json" \
  -d '{"age": 15}'

# Test 3: Custom app error
curl http://localhost:5000/api/test/app-error

# Test 4: Not found error
curl http://localhost:5000/api/test/not-found

# Test 5: Server error
curl http://localhost:5000/api/test/server-error

# Test 6: Async error
curl http://localhost:5000/api/test/async-error

# Test 7: Route not found (404)
curl http://localhost:5000/api/nonexistent/route
```

## Best Practices

1. **Always wrap async handlers**: Use `asyncHandler()` to catch promise rejections
2. **Validate early**: Use `validateInput()` middleware before reaching route logic
3. **Throw specific errors**: Use custom error classes with meaningful codes
4. **Log appropriately**: Errors are automatically logged by middleware
5. **Use pre-built schemas**: Reuse `schemas.email`, `schemas.password`, etc.
6. **Never expose sensitive data**: Error details are filtered in production

## Migration Guide

When creating a new endpoint:

1. Import handlers:
   ```javascript
   const { validateInput, schemas } = require('../middleware/validateInput');
   const { asyncHandler } = require('../middleware/errorHandler');
   ```

2. Wrap async functions:
   ```javascript
   router.post('/endpoint', asyncHandler(async (req, res) => { ... }))
   ```

3. Add validation if needed:
   ```javascript
   router.post('/endpoint', validateInput({ body: Joi.object(...) }), asyncHandler(...))
   ```

4. Return standardized responses:
   ```javascript
   res.json({
     success: true,
     data: result,
     error: null,
   });
   ```

## Next Steps (Phase 2)

Once error handling is working, proceed to:
- Google OAuth integration
- JWT token management
- Protected route middleware
- User authentication endpoints

## Cleanup

Remove test routes before production:
```bash
# In server.js, the test routes are only loaded in non-production:
if (process.env.NODE_ENV !== 'production') {
  app.use('/api/test', require('./routes/test'));
}
```

Set `NODE_ENV=production` in `.env` to disable test endpoints.
