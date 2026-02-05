import { jwtConfig } from '../../src/config/jwt-config';
import { UserRole } from '../../src/types';

describe('JWT Configuration', () => {
  it('should sign and verify token', () => {
    const payload = { id: 1, role: UserRole.USER };
    const token = jwtConfig.signToken(payload);
    const decoded = jwtConfig.verifyToken(token);

    expect(decoded.id).toBe(payload.id);
    expect(decoded.role).toBe(payload.role);
  });

  it('should throw error for invalid token', () => {
    expect(() => {
      jwtConfig.verifyToken('invalid_token');
    }).toThrow();
  });

  it('should use custom expiration', () => {
    const payload = { id: 1, role: UserRole.USER };
    const token = jwtConfig.signToken(payload, '1h');
    const decoded = jwtConfig.verifyToken(token);

    expect(decoded.id).toBe(payload.id);
    expect(decoded.role).toBe(payload.role);
  });
});
