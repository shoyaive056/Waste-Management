import app from './app.js';
import { env } from './config/env.js';
import { prisma } from './config/prisma.js';

const server = app.listen(env.port, '0.0.0.0', () => {
  console.log(`API listening on http://0.0.0.0:${env.port}`);
});

prisma
  .$connect()
  .then(() => console.log('PostgreSQL connection established.'))
  .catch((err) => console.error('Initial PostgreSQL connection check failed:', err.code || err.message));

const shutdown = () => {
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
