import express from 'express';
import cors from 'cors';
import errorHandler from './middlewares/errorHandler.js';
import authRoutes from './routes/auth.js';
import slotRoutes from './routes/slots.js';
import bookingRoutes from './routes/bookings.js';

const app = express();

// Parse incoming JSON request bodies.
app.use(express.json());

// Allow the configured frontend origin to call this API.
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  })
);

// Basic liveness/readiness-style check for developers and deployment tools.
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'ParkEase API is running',
  });
});

// Authentication routes: POST /api/auth/register and POST /api/auth/login.
app.use('/api/auth', authRoutes);

// Parking slot routes: GET/POST /api/slots and GET/PATCH/DELETE /api/slots/:id.
app.use('/api/slots', slotRoutes);
app.use('/api/bookings', bookingRoutes);

// Any unmatched route gets a consistent JSON 404 response.
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Centralized error handler. Keeping this last lets route errors from later
// steps flow into one predictable JSON response shape.
app.use(errorHandler);

export default app;
