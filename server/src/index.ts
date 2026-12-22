import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import mongoSanitize from 'express-mongo-sanitize';
import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import { apiLimiter } from './middleware/rateLimiter.js';
import { errorHandler } from './middleware/errorHandler.js';
import routes from './routes/index.js';

const app = express();

// Enable trust proxy in production or on Vercel (required behind reverse proxies for secure cookies & rate limiting)
if (env.NODE_ENV === 'production' || process.env.VERCEL) {
  app.set('trust proxy', 1);
}

// Security Headers
app.use(helmet());

// Cross-Origin Resource Sharing (CORS) restricted to exact CLIENT_URL with credentials
app.use(
  cors({
    origin: env.CLIENT_URL,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  })
);

// Body parsing with safe size limits (prevents DoS via huge payloads)
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// Cookie Parser
app.use(cookieParser());

// Data sanitization against NoSQL query injection
app.use(mongoSanitize());

// Root endpoint so visiting the backend base URL returns a clean status response
app.get('/', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'DriveEase Vehicle Rental API is running',
    health: '/api/health'
  });
});

// Health check endpoints (exempt from API rate limiting)
app.get('/api/health', (_req, res) => {
  res.status(200).json({
    success: true,
    status: 'healthy',
    message: 'Vehicle Rental API is healthy',
    timestamp: new Date().toISOString()
  });
});

app.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    status: 'healthy',
    timestamp: new Date().toISOString()
  });
});

// General Rate Limiting for all /api endpoints
app.use('/api', apiLimiter);

// Ensure MongoDB connection is ready before handling API routes (essential for serverless cold starts)
app.use('/api', async (_req, _res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    next(error);
  }
});

// API Routes
app.use('/api', routes);

// 404 Route Handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `Endpoint ${req.originalUrl} not found on this server`
  });
});

// Centralized Error Handler
app.use(errorHandler);

// Start server
const startServer = async () => {
  try {
    await connectDB();
    const port = process.env.PORT || env.PORT;
    const server = app.listen(port, () => {
      console.log(`[Server] Vehicle Rental System API running on port ${port} in ${env.NODE_ENV} mode`);
      console.log(`[Server] Allowed CORS Origin: ${env.CLIENT_URL}`);
    });

    const shutdown = async () => {
      console.log('[Server] Gracefully shutting down...');
      server.close(() => {
        console.log('[Server] HTTP server closed.');
        process.exit(0);
      });
    };

    process.on('SIGTERM', shutdown);
    process.on('SIGINT', shutdown);
  } catch (error) {
    console.error('[Server] Failed to initialize server:', error);
    process.exit(1);
  }
};

// Start local/traditional HTTP server (skipped in Vercel serverless environment)
if (!process.env.VERCEL) {
  startServer();
}

export default app;
