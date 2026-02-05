import { Request, Response, NextFunction } from 'express';
import { FreightController } from '../../../../src/features/freight/controllers/freight-controller';

describe('FreightController', () => {
  let freightController: FreightController;
  let mockFreightService: any;
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    mockFreightService = {
      calculateFreight: jest.fn(),
      getFreightTypes: jest.fn(),
    };

    freightController = new FreightController(mockFreightService);

    mockReq = {
      body: {},
    };
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    mockNext = jest.fn();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('calculateFreight', () => {
    it('should calculate freight successfully', async () => {
      const mockRequest = {
        originZipCode: '01310100',
        destinationZipCode: '20040002',
        weight: 2.5,
        freightType: 'Normal',
      };

      mockReq.body = mockRequest;
      mockFreightService.calculateFreight.mockResolvedValue({
        originZipCode: '01310100',
        destinationZipCode: '20040002',
        weight: 2.5,
        freightType: 'Normal',
        distance: 360,
        price: 905,
        originData: { city: 'São Paulo', state: 'SP' },
        destinationData: { city: 'Rio de Janeiro', state: 'RJ' },
      });

      await freightController.calculateFreight(mockReq as Request, mockRes as Response, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: expect.objectContaining({
          originZipCode: '01310100',
          destinationZipCode: '20040002',
          weight: 2.5,
          freightType: 'Normal',
          distance: 360,
          price: 905,
        }),
        message: 'Freight calculated successfully',
      });
    });

    it('should pass validation errors to error middleware', async () => {
      mockReq.body = {
        destinationZipCode: '20040002',
        weight: 2.5,
        freightType: 'Normal',
      };

      const validationError = new Error('Missing required fields: originZipCode');
      mockFreightService.calculateFreight.mockRejectedValueOnce(validationError);

      await freightController.calculateFreight(mockReq as Request, mockRes as Response, mockNext);

      expect(mockNext).toHaveBeenCalledWith(validationError);
    });

    it('should pass errors to error middleware', async () => {
      mockReq.body = {
        originZipCode: '01310100',
        destinationZipCode: '20040002',
        weight: 2.5,
        freightType: 'Normal',
      };

      const mockError = new Error('API error');
      mockFreightService.calculateFreight.mockImplementationOnce(() => {
        return Promise.reject(mockError);
      });

      await freightController.calculateFreight(mockReq as Request, mockRes as Response, mockNext);

      expect(mockNext).toHaveBeenCalledWith(mockError);
      expect(mockNext).toHaveBeenCalledTimes(1);
    });
  });

  describe('getFreightTypes', () => {
    it('should get freight types', async () => {
      mockFreightService.getFreightTypes.mockResolvedValue(['Normal', 'Sedex', 'Sedex10']);

      await freightController.getFreightTypes(mockReq as Request, mockRes as Response, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: {
          freightTypes: ['Normal', 'Sedex', 'Sedex10'],
        },
      });
    });

    it('should pass errors to error middleware', async () => {
      const mockError = new Error('API error');
      mockFreightService.getFreightTypes.mockRejectedValueOnce(mockError);

      await freightController.getFreightTypes(mockReq as Request, mockRes as Response, mockNext);

      expect(mockNext).toHaveBeenCalledWith(mockError);
      expect(mockNext).toHaveBeenCalledTimes(1);
    });
  });
});
