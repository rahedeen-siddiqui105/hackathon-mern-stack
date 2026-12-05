// Local development / any normal Node host (Render, Railway, etc.)
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import app from './app.js';
import { connectDB } from './db.js';

const PORT = process.env.PORT || 5000;

// If the client has been built, serve it too (single-server mode)
const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), '../client/dist');
app.use(express.static(dist));
app.get(/^\/(?!api).*/, (req, res, next) => res.sendFile(path.join(dist, 'index.html'), (err) => err && next()));

connectDB()
  .then(() => console.log('MongoDB connected'))
  .catch((err) => console.error('MongoDB connection failed:', err.message));

app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
