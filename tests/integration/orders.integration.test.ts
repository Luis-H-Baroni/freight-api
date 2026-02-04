import request from 'supertest';
import { createApp } from '../../src/app';

describe('Order Integration', () => {
  let app: any;

  beforeEach(() => {
    app = createApp();
  });

  it('should have order routes registered', async () => {
    const response = await request(app)
      .get('/api/orders')
      .set('Authorization', 'Bearer fake-token');

    expect(response.status).toBe(401);
  });
});
