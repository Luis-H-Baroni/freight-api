import request from 'supertest';
import { createApp } from '../../src/app';

describe('Freight Integration', () => {
  let app: any;

  beforeEach(() => {
    app = createApp();
  });

  it('should have freight routes registered', async () => {
    const response = await request(app).get('/api/freight/types');

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.freightTypes).toBeDefined();
  });
});
