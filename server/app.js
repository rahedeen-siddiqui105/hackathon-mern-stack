import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { connectDB } from './db.js';
import itemsRouter from './routes/items.js';

const app = express();

const origins = process.env.CLIENT_ORIGIN?.split(',').map((s) => s.trim()).filter(Boolean);
app.use(cors(origins?.length ? { origin: origins } : undefined));
app.use(express.json({ limit: '1mb' }));

// Health check (does not need the database)
app.get('/api/health', (req, res) => {
  res.json({ ok: true, db: ['disconnected', 'connected', 'connecting', 'disconnecting'][mongoose.connection.readyState] });
});

// Make sure the DB is connected before any other /api route
app.use('/api', async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    next(err);
  }
});

app.use('/api/items', itemsRouter);
// Add more routers here, e.g. app.use('/api/users', usersRouter);

app.use('/api', (req, res) => res.status(404).json({ error: 'Route not found' }));

// Central error handler (Express 5 forwards async errors here automatically)
app.use((err, req, res, next) => {
  if (err.name === 'ValidationError') return res.status(400).json({ error: err.message });
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || 'Server error' });
});

export default app;
