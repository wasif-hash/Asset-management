import app from './app';
import { connectDB } from './core/config/db';
import { env } from './core/config/env';
import { logger } from './core/utils/logger';

async function start() {
  await connectDB();
  app.listen(env.PORT, () => {
    logger.info(`Server listening on port ${env.PORT} [${env.NODE_ENV}]`);
  });
}

start().catch((err) => {
  logger.error('Failed to start server', err);
  process.exit(1);
});
