import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { config } from './env';
import { logger } from '../utils/logger';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: config.database.host,
  port: config.database.port,
  username: config.database.username,
  password: config.database.password,
  database: config.database.database,
  synchronize: false,
  logging: config.nodeEnv === 'development',
  entities: [__dirname + '/../**/*model.{js,ts}'],
  migrations: [__dirname + '/../migrations/*.{js,ts}'],
  subscribers: [],
});

export const initializeDatabase = async (): Promise<void> => {
  try {
    await AppDataSource.initialize();
    logger.info(`Database connected: ${config.database.database}`, {
      host: config.database.host,
      port: config.database.port,
    });
  } catch (error) {
    logger.error('Database connection failed', { error });
    throw error;
  }
};
