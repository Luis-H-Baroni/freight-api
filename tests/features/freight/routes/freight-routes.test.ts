import request from 'supertest';
import express from 'express';
import { createFreightRoutes } from '../../../../src/features/freight/routes/freight-routes';

describe('Freight Routes', () => {
  let app: express.Application;
  let mockFreightController: any;

  beforeEach(() => {
    mockFreightController = {
      calculateFreight: jest.fn((req, res, _next) => {
        const requiredFields = ['originZipCode', 'destinationZipCode', 'weight', 'freightType'];
        const missingFields = requiredFields.filter((field) => !req.body[field]);

        if (missingFields.length > 0) {
          res.status(400).json({ error: `Missing required fields: ${missingFields.join(', ')}` });
          return;
        }

        res.status(200).json({
          originZipCode: '01310100',
          destinationZipCode: '20040002',
          weight: 2.5,
          freightType: 'Normal',
          distance: 360,
          price: 905,
        });
      }),
      getFreightTypes: jest.fn((req, res, _next) => {
        res.status(200).json({
          freightTypes: ['Normal', 'Sedex', 'Sedex10'],
        });
      }),
    };

    app = express();
    app.use(express.json());
    app.use('/api/freight', createFreightRoutes(mockFreightController));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/freight/calculate', () => {
    it('should calculate freight', async () => {
      const response = await request(app).post('/api/freight/calculate').send({
        originZipCode: '01310100',
        destinationZipCode: '20040002',
        weight: 2.5,
        freightType: 'Normal',
      });

      expect(response.status).toBe(200);
      expect(response.body.price).toBe(905);
    });

    it('should return 400 for missing fields', async () => {
      const response = await request(app).post('/api/freight/calculate').send({
        originZipCode: '01310100',
        weight: 2.5,
      });

      expect(response.status).toBe(400);
    });
  });

  describe('GET /api/freight/types', () => {
    it('should return freight types', async () => {
      const response = await request(app).get('/api/freight/types');

      expect(response.status).toBe(200);
      expect(response.body.freightTypes).toContain('Normal');
      expect(response.body.freightTypes).toContain('Sedex');
      expect(response.body.freightTypes).toContain('Sedex10');
    });
  });
});
