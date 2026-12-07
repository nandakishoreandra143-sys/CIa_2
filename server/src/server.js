import { createApp } from './app.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import { env } from './config/env.js';

async function startServer() {
  try {
    await connectDatabase();
    const app = createApp();

    const server = app.listen(env.PORT, () => {
      console.log(`[API] CampusMap Notes server listening on http://localhost:${env.PORT}`);
    });

    const shutdown = async (signal) => {
      console.log(`\n[API] Received ${signal}. Closing server gracefully...`);
      server.close(async () => {
        await disconnectDatabase();
        process.exit(0);
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (err) {
    console.error('[API] Failed to start server:', err);
    process.exit(1);
  }
}

startServer();
