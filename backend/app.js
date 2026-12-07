import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import mongoose from 'mongoose';
import { connectDB } from './db.js';

// Import routes
import authRouter from './routes/auth.js';
import bookingsRouter from './routes/bookings.js';
import paymentsRouter from './routes/payments.js';
import providersRouter from './routes/providers.js';
import servicesRouter from './routes/services.js';
import notificationsRouter from './routes/notifications.js';
import adminRouter from './routes/admin.js';
import reviewsRouter from './routes/reviews.js';

const app = express();

// Security headers
app.use(helmet({ contentSecurityPolicy: false }));

// CORS
const origins = process.env.CLIENT_ORIGIN?.split(',').map(s => s.trim()).filter(Boolean);
app.use(cors(origins?.length ? { origin: origins, credentials: true } : { origin: '*' }));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    app: 'Sahulat',
    db: ['disconnected', 'connected', 'connecting', 'disconnecting'][mongoose.connection.readyState],
  });
});

// Connect DB before API routes
app.use('/api', async (req, res, next) => {
  try { await connectDB(); next(); }
  catch (err) { next(err); }
});

// API routes
app.use('/api/auth', authRouter);
app.use('/api/bookings', bookingsRouter);
app.use('/api/payments', paymentsRouter);
app.use('/api/providers', providersRouter);
app.use('/api/services', servicesRouter);
app.use('/api/notifications', notificationsRouter);
app.use('/api/admin', adminRouter);
app.use('/api/reviews', reviewsRouter);

// 404 for unmatched API routes
app.use('/api', (req, res) => res.status(404).json({ error: 'Route not found' }));

// Central error handler
app.use((err, req, res, next) => {
  if (err.name === 'ValidationError') return res.status(400).json({ error: err.message });
  if (err.code === 11000) return res.status(400).json({ error: 'Duplicate entry' });
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || 'Server error' });
});

export default app;
