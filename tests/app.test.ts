import request from 'supertest';
import { createApp } from '../src/app';

describe('Express App', () => {
  let app: any;

  beforeEach(() => {
    app = createApp();
  });

  it('should create express app', () => {
    expect(app).toBeDefined();
  });

  it('should respond to health check', async () => {
    const response = await request(app).get('/health');
    expect(response.status).toBe(200);
    expect(response.body.status).toBe('ok');
    expect(response.body.timestamp).toBeDefined();
  });

  it('should return 404 for unknown routes', async () => {
    const response = await request(app).get('/unknown');
    expect(response.status).toBe(404);
    expect(response.body.error).toBe('Route not found');
  });
});
