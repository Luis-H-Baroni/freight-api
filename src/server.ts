import { createApp } from './app';
import { initializeDatabase } from './config/database';
import { config } from './config/env';
import { logger } from './utils/logger';

const startServer = async (): Promise<void> => {
  try {
    await initializeDatabase();

    const app = createApp();
    const port = config.port;

    app.listen(port, () => {
      logger.info(`Server started`, { port, environment: config.nodeEnv });
    });
  } catch (error) {
    logger.error('Server startup failed', { error });
    process.exit(1);
  }
};

if (require.main === module) {
  startServer();
}

export { startServer };
