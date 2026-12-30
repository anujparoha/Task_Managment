import 'dotenv/config';
import { createApp } from './app.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';

const PORT = Number(process.env.PORT) || 5000;

async function startServer() {
  try {
    const dbInfo = await connectDatabase();
    console.log(`Database connected (${dbInfo.mode}): ${dbInfo.uri}`);

    const app = createApp();
    const server = app.listen(PORT, () => {
      console.log(`Ticket System API listening on http://localhost:${PORT}`);
    });

    const shutdown = async () => {
      console.log('\nShutting down server...');
      server.close(async () => {
        await disconnectDatabase();
        process.exit(0);
      });
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

startServer();
