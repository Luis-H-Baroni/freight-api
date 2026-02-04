import request from 'supertest';
import { createApp } from '../../src/app';

describe('Delivery Integration', () => {
  let app: any;

  beforeEach(() => {
    app = createApp();
  });

  it('should have delivery routes registered', async () => {
    const response = await request(app)
      .get('/api/delivery/orders')
      .set('Authorization', 'Bearer fake-token');

    expect(response.status).toBe(401);
  });
});
