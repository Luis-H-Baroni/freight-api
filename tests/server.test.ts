import { config } from '../src/config/env';

describe('Server Configuration', () => {
  it('should have valid port configuration', () => {
    expect(config.port).toBeDefined();
    expect(typeof config.port).toBe('number');
    expect(config.port).toBeGreaterThan(0);
  });

  it('should have valid node environment', () => {
    expect(config.nodeEnv).toBeDefined();
    expect(['development', 'production', 'test']).toContain(config.nodeEnv);
  });
});
