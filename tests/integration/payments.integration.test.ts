import request from 'supertest';
import { createApp } from '../../src/app';

describe('Payment Integration', () => {
  let app: any;

  beforeEach(() => {
    app = createApp();
  });

  it('should have payment routes registered', async () => {
    const response = await request(app)
      .post('/api/payments/process')
      .set('Authorization', 'Bearer fake-token')
      .send({
        orderId: 1,
        paymentMethod: 'credit_card',
      });

    expect(response.status).toBe(401);
  });
});
