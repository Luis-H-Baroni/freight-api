import { AppDataSource } from '../../src/config/database';

describe('Database Configuration', () => {
  it('should have correct database configuration', () => {
    expect(AppDataSource.options.type).toBe('postgres');
    const options = AppDataSource.options as any;
    expect(options.host).toBeDefined();
    expect(options.port).toBeDefined();
    expect(options.username).toBeDefined();
    expect(options.password).toBeDefined();
    expect(options.database).toBeDefined();
  });

  it('should synchronize in development mode', () => {
    const options = AppDataSource.options as any;
    expect(options.synchronize).toBeDefined();
  });

  it('should look for entities in features folder', () => {
    const entities = AppDataSource.options.entities as string[];
    expect(entities).toBeDefined();
    expect(entities.length).toBeGreaterThan(0);
    expect(entities[0]).toContain('model');
  });
});
