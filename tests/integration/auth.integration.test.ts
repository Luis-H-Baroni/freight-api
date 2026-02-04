import request from 'supertest';
import { createApp } from '../../src/app';

describe('Auth Integration', () => {
  let app: any;

  beforeEach(() => {
    app = createApp();
  });

  it('should have auth routes registered', async () => {
    const response = await request(app).post('/api/auth/login').send({
      identifier: 'test@example.com',
      password: 'password',
      type: 'user',
    });

    expect(response.status).not.toBe(404);
  });
});
