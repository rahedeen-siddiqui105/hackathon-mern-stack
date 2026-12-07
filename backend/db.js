import mongoose from 'mongoose';

// Cache the connection across serverless invocations (Vercel) and hot reloads.
let cached = globalThis._mongoose ?? (globalThis._mongoose = { conn: null, promise: null });

export async function connectDB() {
  if (cached.conn) return cached.conn;
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is not set. Copy .env.example to .env and fill it in.');
  cached.promise ??= mongoose
    .connect(uri, { serverSelectionTimeoutMS: 8000 })
    .catch((err) => {
      cached.promise = null; // allow retry on next request
      throw err;
    });
  cached.conn = await cached.promise;
  return cached.conn;
}
