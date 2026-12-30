import mongoose from 'mongoose';

let memoryServer = null;

/**
 * Connects Mongoose to MongoDB using MONGODB_URI, or an in-memory MongoDB
 * instance when USE_MEMORY_DB=true (useful for zero-config local dev/testing).
 */
export async function connectDatabase() {
  const useMemoryDb = process.env.USE_MEMORY_DB === 'true';

  if (useMemoryDb) {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    const uri = memoryServer.getUri();
    await mongoose.connect(uri);
    return { mode: 'memory', uri };
  }

  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/ticket_system';
  const maxRetries = Number(process.env.DB_CONNECT_RETRIES) || 5;
  const retryDelayMs = Number(process.env.DB_RETRY_DELAY_MS) || 2000;

  let lastError;
  for (let attempt = 1; attempt <= maxRetries; attempt += 1) {
    try {
      await mongoose.connect(uri);
      return { mode: 'mongodb', uri };
    } catch (err) {
      lastError = err;
      if (attempt < maxRetries) {
        console.warn(
          `MongoDB connection attempt ${attempt}/${maxRetries} failed (${err.message}). Retrying in ${retryDelayMs}ms...`
        );
        await new Promise((resolve) => setTimeout(resolve, retryDelayMs));
      }
    }
  }

  throw lastError;
}

/**
 * Gracefully disconnects Mongoose and stops any in-memory MongoDB server.
 */
export async function disconnectDatabase() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
