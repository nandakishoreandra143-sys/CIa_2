import mongoose from 'mongoose';
import { env } from './env.js';
import { Location } from '../models/Location.js';
import { seedDatabase } from '../seed/seedDatabase.js';

let memoryServer = null;

export async function connectDatabase() {
  if (env.USE_IN_MEMORY_DB) {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    const uri = memoryServer.getUri();
    await mongoose.connect(uri);
    console.log(`[DB] Connected to in-memory MongoDB at ${uri}`);

    if (env.AUTO_SEED_IN_MEMORY) {
      const existingCount = await Location.countDocuments();
      if (existingCount === 0) {
        const result = await seedDatabase({ clearExisting: false });
        console.log(
          `[DB] Auto-seeded in-memory DB: ${result.locationsCount} locations, ${result.flagsCount} flags, ${result.correctionsCount} corrections`
        );
      }
    }
    return;
  }

  await mongoose.connect(env.MONGODB_URI, {
    serverSelectionTimeoutMS: 5000,
  });
  console.log('[DB] Connected to MongoDB');
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
