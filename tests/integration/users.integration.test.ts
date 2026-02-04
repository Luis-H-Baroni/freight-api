import request from 'supertest';
import { createApp } from '../../src/app';

describe('Users Integration', () => {
  let app: any;

  beforeEach(() => {
    app = createApp();
  });

  it('should have user routes registered', async () => {
    const response = await request(app).post('/api/users/register').send({
      name: 'Test User',
      phone: '1234567890',
      email: 'test@example.com',
      password: 'password',
    });

    expect(response.status).not.toBe(404);
  });
});
