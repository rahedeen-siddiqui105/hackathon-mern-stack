import path from 'node:path';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import express from 'express';
import app from './app.js';
import { connectDB } from './db.js';
import { initSocket } from './socket.js';

const PORT = process.env.PORT || 5000;
const httpServer = createServer(app);

// Initialize Socket.IO
const io = initSocket(httpServer);
app.set('io', io); // Make io accessible in routes via req.app.get('io')

// Serve client build in production
const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), '../frontend/dist');
app.use(express.static(dist));
app.get(/^\/(?!api).*/, (req, res, next) => res.sendFile(path.join(dist, 'index.html'), err => err && next()));

connectDB()
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection failed:', err.message));

httpServer.listen(PORT, () => console.log(`Sahulat API + Socket.IO on http://localhost:${PORT}`));
