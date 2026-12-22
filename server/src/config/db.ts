import mongoose from 'mongoose';
import { env } from './env.js';

let connectionPromise: Promise<typeof mongoose> | null = null;

export const connectDB = async (): Promise<void> => {
  if (mongoose.connection.readyState === 1) {
    return;
  }

  try {
    if (!connectionPromise) {
      connectionPromise = mongoose.connect(env.MONGO_URI, {
        serverSelectionTimeoutMS: 5000,
        autoIndex: true
      });
    }
    const conn = await connectionPromise;
    console.log(`[MongoDB] Connected successfully to host: ${conn.connection.host}`);
  } catch (error) {
    connectionPromise = null;
    console.error(`[MongoDB] Connection error: ${(error as Error).message}`);
    if (env.NODE_ENV === 'production' && !process.env.VERCEL) {
      process.exit(1);
    }
    throw error;
  }
};

mongoose.connection.on('disconnected', () => {
  connectionPromise = null;
  console.warn('[MongoDB] Connection lost. Attempting reconnection...');
});

mongoose.connection.on('error', (err) => {
  connectionPromise = null;
  console.error(`[MongoDB] Runtime error: ${err.message}`);
});
