// Backend Server - Express + MongoDB
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const helmet = require('helmet');
const logger = require('./utils/logger');
const { errorHandler, asyncHandler } = require('./middleware/errorHandler');
const { validateInput, schemas } = require('./middleware/validateInput');
const { NotFoundError } = require('./utils/errorHandler');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// ============================================
// Middleware
// ============================================

// Security
app.use(helmet());

// CORS Configuration
const corsOptions = {
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true,
  optionsSuccessStatus: 200,
};
app.use(cors(corsOptions));

// Body Parser
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Request Logging Middleware
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path}`, {
    ip: req.ip,
    userAgent: req.get('user-agent'),
  });
  next();
});

// ============================================
// MongoDB Connection
// ============================================

const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI;
    if (!mongoUri) {
      throw new Error('MONGO_URI is not defined in environment variables');
    }

    await mongoose.connect(mongoUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    logger.info('✅ MongoDB connected successfully', {
      url: mongoUri.split('?')[0], // Hide credentials
    });
  } catch (error) {
    logger.error('❌ MongoDB connection failed', {
      error: error.message,
    });
    process.exit(1);
  }
};

// ============================================
// Routes (Placeholder - will add in Phase 2+)
// ============================================

// Health Check Endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Backend service is running',
    timestamp: new Date().toISOString(),
  });
});

// Welcome Endpoint
app.get('/api', (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      message: 'Welcome to Itinerary Travel Planner API',
      version: '1.0.0',
      endpoints: {
        health: '/api/health',
        auth: '/api/auth',
        trips: '/api/trips',
        destinations: '/api/destinations',
        itinerary: '/api/itinerary',
        expenses: '/api/expenses',
        weather: '/api/weather',
      },
    },
    error: null,
  });
});

// ============================================
// Mount Routes
// ============================================

// Auth Routes
app.use('/api/auth', require('./routes/auth'));

// Trip Routes
app.use('/api/trips', require('./routes/trips'));

// AI Routes (Phase 4)
app.use('/api/ai', require('./routes/ai'));

// Weather Routes (Phase 4)
app.use('/api/weather', require('./routes/weather'));

// Test Routes (Development Only - Remove before production)
if (process.env.NODE_ENV !== 'production') {
  app.use('/api/test', require('./routes/test'));
}

// ============================================
// 404 Handler
// ============================================

app.use((req, res, next) => {
  next(new NotFoundError(`Route ${req.method} ${req.path} not found`));
});

// ============================================
// Global Error Handler (Must be last middleware)
// ============================================

app.use(errorHandler);

// ============================================
// Server Startup
// ============================================

const startServer = async () => {
  try {
    // Connect to MongoDB
    await connectDB();

    // Start Express server
    const server = app.listen(PORT, () => {
      logger.info(`🚀 Server running on http://localhost:${PORT}`, {
        environment: process.env.NODE_ENV || 'development',
      });
    });

    // Graceful Shutdown
    process.on('SIGTERM', () => {
      logger.info('SIGTERM signal received: closing HTTP server');
      server.close(() => {
        logger.info('HTTP server closed');
        mongoose.connection.close(false, () => {
          logger.info('MongoDB connection closed');
          process.exit(0);
        });
      });
    });
  } catch (error) {
    logger.error('Failed to start server', {
      error: error.message,
    });
    process.exit(1);
  }
};

// Only start server if not in test environment
if (process.env.NODE_ENV !== 'test') {
  startServer();
}

module.exports = app;
