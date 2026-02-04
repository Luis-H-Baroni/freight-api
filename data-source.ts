import { DataSource, DataSourceOptions } from 'typeorm';
import { config } from './src/config/env';

export const dataSourceOptions: DataSourceOptions = {
  type: 'postgres',
  host: config.database.host,
  port: config.database.port,
  username: config.database.username,
  password: config.database.password,
  database: config.database.database,
  entities: ['src/**/*model.{js,ts}'],
  migrations: ['src/migrations/*.{js,ts}'],
  synchronize: false,
  logging: false,
};

const dataSource = new DataSource(dataSourceOptions);

export default dataSource;
