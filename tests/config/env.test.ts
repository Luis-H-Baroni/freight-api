import { config } from '../../src/config/env';

describe('Environment Configuration', () => {
  it('should have required server configuration', () => {
    expect(config.port).toBeDefined();
    expect(config.nodeEnv).toBeDefined();
  });

  it('should have database configuration', () => {
    expect(config.database.host).toBeDefined();
    expect(config.database.port).toBeDefined();
    expect(config.database.username).toBeDefined();
    expect(config.database.password).toBeDefined();
    expect(config.database.database).toBeDefined();
  });

  it('should have JWT configuration', () => {
    expect(config.jwt.secret).toBeDefined();
    expect(config.jwt.expiresIn).toBeDefined();
  });

  it('should have external API configuration', () => {
    expect(config.apis.brasilApi).toBeDefined();
    expect(config.apis.osrmApi).toBeDefined();
  });
});
