import mongoose from 'mongoose';

function getMongoUri() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is required');
  return uri;
}

const CONNECT_OPTIONS = {
  serverSelectionTimeoutMS: 10000, // fail fast if DB unreachable
  socketTimeoutMS: 45000,
  maxPoolSize: 10,
};

let cached = global.mongoose || { conn: null, promise: null };
global.mongoose = cached;

export async function connectDB() {
  if (cached.conn) {
    // Return existing connection only if actually connected
    if (mongoose.connection.readyState === 1) return cached.conn;
    // Otherwise reset and reconnect
    cached.conn = null;
    cached.promise = null;
  }

  if (!cached.promise) {
    const uri = getMongoUri();
    cached.promise = mongoose
      .connect(uri, CONNECT_OPTIONS)
      .then(m => m)
      .catch(() => {
        cached.promise = null; // allow retry on next request
        throw new Error('Database connection failed');
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}
