import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { seedDatabase } from './seedDatabase.js';

async function runSeed() {
  try {
    console.log(`Connecting to MongoDB (${env.MONGODB_URI})...`);
    await mongoose.connect(env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    });

    const result = await seedDatabase({ clearExisting: true });
    console.log(
      `Seeded ${result.locationsCount} locations, ${result.flagsCount} open flags, and ${result.correctionsCount} pending corrections.`
    );
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('Failed to seed CampusMap Notes database:', err.message);
    process.exit(1);
  }
}

runSeed();
