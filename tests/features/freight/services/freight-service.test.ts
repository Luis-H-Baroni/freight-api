import {
  FreightService,
  CalculateFreightRequest,
} from '../../../../src/features/freight/services/freight-service';
import { FreightType } from '../../../../src/types/enums';
import { AppError } from '../../../../src/middleware/error-middleware';

describe('FreightService', () => {
  let freightService: FreightService;
  let mockExternalApiService: any;

  beforeEach(() => {
    mockExternalApiService = {
      validateZipCode: jest.fn(),
      calculateDistance: jest.fn(),
    };

    freightService = new FreightService(mockExternalApiService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('calculateFreight', () => {
    it('should calculate freight successfully', async () => {
      const request: CalculateFreightRequest = {
        originZipCode: '01310100',
        destinationZipCode: '20040002',
        weight: 2.5,
        freightType: FreightType.Normal,
      };

      mockExternalApiService.validateZipCode
        .mockResolvedValueOnce({ cep: '01310100', city: 'São Paulo', state: 'SP' })
        .mockResolvedValueOnce({ cep: '20040002', city: 'Rio de Janeiro', state: 'RJ' });
      mockExternalApiService.calculateDistance.mockResolvedValue(360);

      const result = await freightService.calculateFreight(request);

      expect(result.originZipCode).toBe('01310100');
      expect(result.destinationZipCode).toBe('20040002');
      expect(result.weight).toBe(2.5);
      expect(result.freightType).toBe(FreightType.Normal);
      expect(result.distance).toBe(360);
      expect(result.price).toBe(905);
      expect(result.originData).toEqual({ city: 'São Paulo', state: 'SP' });
      expect(result.destinationData).toEqual({ city: 'Rio de Janeiro', state: 'RJ' });
    });

    it('should calculate Sedex freight', async () => {
      const request: CalculateFreightRequest = {
        originZipCode: '01310100',
        destinationZipCode: '20040002',
        weight: 2.5,
        freightType: FreightType.Sedex,
      };

      mockExternalApiService.validateZipCode
        .mockResolvedValueOnce({ cep: '01310100', city: 'São Paulo', state: 'SP' })
        .mockResolvedValueOnce({ cep: '20040002', city: 'Rio de Janeiro', state: 'RJ' });
      mockExternalApiService.calculateDistance.mockResolvedValue(360);

      const result = await freightService.calculateFreight(request);

      expect(result.price).toBe(910);
    });

    it('should calculate Sedex10 freight', async () => {
      const request: CalculateFreightRequest = {
        originZipCode: '01310100',
        destinationZipCode: '20040002',
        weight: 2.5,
        freightType: FreightType.Sedex10,
      };

      mockExternalApiService.validateZipCode
        .mockResolvedValueOnce({ cep: '01310100', city: 'São Paulo', state: 'SP' })
        .mockResolvedValueOnce({ cep: '20040002', city: 'Rio de Janeiro', state: 'RJ' });
      mockExternalApiService.calculateDistance.mockResolvedValue(360);

      const result = await freightService.calculateFreight(request);

      expect(result.price).toBe(915);
    });

    it('should throw error for missing required fields', async () => {
      const request: CalculateFreightRequest = {
        originZipCode: '01310100',
        destinationZipCode: '20040002',
        weight: 0,
        freightType: FreightType.Normal,
      };

      await expect(freightService.calculateFreight(request)).rejects.toThrow(
        'Missing required fields: weight'
      );
    });

    it('should throw error for negative weight', async () => {
      const request: CalculateFreightRequest = {
        originZipCode: '01310100',
        destinationZipCode: '20040002',
        weight: -1,
        freightType: FreightType.Normal,
      };

      await expect(freightService.calculateFreight(request)).rejects.toThrow(
        new AppError(400, 'Weight must be greater than 0')
      );
    });

    it('should throw error for invalid freight type', async () => {
      const request: CalculateFreightRequest = {
        originZipCode: '01310100',
        destinationZipCode: '20040002',
        weight: 2.5,
        freightType: 'Invalid' as FreightType,
      };

      await expect(freightService.calculateFreight(request)).rejects.toThrow(
        new AppError(400, 'Invalid freight type')
      );
    });
  });

  describe('getFreightTypes', () => {
    it('should return all freight types', () => {
      const types = freightService.getFreightTypes();

      expect(types).toEqual([FreightType.Normal, FreightType.Sedex, FreightType.Sedex10]);
    });
  });
});
