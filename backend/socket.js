import { Server } from 'socket.io';
import { verifyToken } from './utils/jwt.js';

export function initSocket(httpServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_ORIGIN?.split(',').map(s => s.trim()) || '*',
      methods: ['GET', 'POST'],
    },
  });

  // JWT authentication middleware for sockets
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token || socket.handshake.query?.token;
    if (!token) return next(new Error('Authentication required'));

    try {
      const decoded = verifyToken(token);
      socket.userId = decoded.id;
      next();
    } catch (err) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    // Join user's personal room for targeted notifications
    socket.join(`user:${socket.userId}`);
    console.log(`Socket connected: user ${socket.userId}`);

    // Join role-based rooms (optional, set by client)
    socket.on('join-role', (role) => {
      socket.join(`role:${role}`);
    });

    // Join booking room to watch status updates
    socket.on('watch-booking', (bookingId) => {
      socket.join(`booking:${bookingId}`);
    });

    socket.on('disconnect', () => {
      console.log(`Socket disconnected: user ${socket.userId}`);
    });
  });

  return io;
}
