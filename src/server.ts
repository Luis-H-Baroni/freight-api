import { createApp } from './app';
import { initializeDatabase } from './config/database';
import { config } from './config/env';
import { Logger } from './utils';
import { AppDataSource } from './config/database';

const startServer = async (): Promise<void> => {
  try {
    await initializeDatabase();

    const app = createApp();
    const port = config.port;

    const server = app.listen(port, () => {
      Logger.info('Server started', {
        port,
        environment: config.nodeEnv,
      });
    });

    const gracefulShutdown = async (signal: string): Promise<void> => {
      Logger.info(`Received ${signal}. Shutting down gracefully...`);

      server.close(async () => {
        Logger.info('HTTP server closed');

        if (AppDataSource.isInitialized) {
          await AppDataSource.destroy();
          Logger.info('Database connection closed');
        }

        process.exit(0);
      });

      setTimeout(() => {
        Logger.error('Forced shutdown after timeout');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));
  } catch (error) {
    Logger.error('Server startup failed', {
      error: error instanceof Error ? error.message : error,
    });
    process.exit(1);
  }
};

if (require.main === module) {
  startServer();
}

export { startServer };
