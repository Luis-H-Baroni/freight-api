import axios from 'axios';
import { ExternalApiService } from '../../../../src/features/freight/services/external-api-service';
import { ValidationError, NotFoundError } from '../../../../src/utils/errors';

jest.mock('axios');
jest.mock('../../../../src/config/env', () => ({
  config: {
    apis: {
      brasilApi: 'https://brasilapi.com.br',
      osrmApi: 'http://router.project-osrm.org',
    },
  },
}));

describe('ExternalApiService', () => {
  let externalApiService: ExternalApiService;
  let axiosIsAxiosErrorSpy: jest.SpyInstance;

  beforeEach(() => {
    externalApiService = new ExternalApiService();
    jest.clearAllMocks();
    axiosIsAxiosErrorSpy = jest.spyOn(axios, 'isAxiosError').mockReturnValue(false);
  });

  afterEach(() => {
    axiosIsAxiosErrorSpy.mockRestore();
  });

  describe('validateZipCode', () => {
    it('should validate valid ZIP code', async () => {
      const mockZipCodeData = {
        cep: '01310-100',
        state: 'SP',
        city: 'São Paulo',
        neighborhood: 'Bela Vista',
        street: 'Av. Paulista',
        service: 'correios',
      };

      (axios.get as jest.Mock).mockResolvedValue({ data: mockZipCodeData });

      const result = await externalApiService.validateZipCode('01310100');

      expect(result).toEqual(mockZipCodeData);
      expect(axios.get).toHaveBeenCalledWith('https://brasilapi.com.br/api/cep/v2/01310100');
    });

    it('should throw error for invalid ZIP code length', async () => {
      await expect(externalApiService.validateZipCode('123456')).rejects.toThrow(
        new ValidationError('Invalid ZIP code format. Must have 8 digits')
      );
    });

    it('should throw error for non-existent ZIP code', async () => {
      const axiosError = {
        response: { status: 404 },
        isAxiosError: true,
      };

      (axios.get as jest.Mock).mockRejectedValue(axiosError);
      axiosIsAxiosErrorSpy.mockReturnValue(true);

      await expect(externalApiService.validateZipCode('00000000')).rejects.toThrow(
        new NotFoundError('ZIP code not found')
      );
    });
  });

  describe('calculateDistance', () => {
    it('should calculate distance between two ZIP codes', async () => {
      const mockZipCodeData1 = {
        cep: '01310100',
        location: {
          coordinates: {
            latitude: -23.561684,
            longitude: -46.655981,
          },
        },
      };

      const mockZipCodeData2 = {
        cep: '20040002',
        location: {
          coordinates: {
            latitude: -22.9035,
            longitude: -43.2096,
          },
        },
      };

      const mockOsrmResponse = {
        code: 'Ok',
        routes: [
          {
            distance: 360000,
            duration: 14400,
          },
        ],
      };

      (axios.get as jest.Mock)
        .mockResolvedValueOnce({ data: mockZipCodeData1 })
        .mockResolvedValueOnce({ data: mockZipCodeData1 })
        .mockResolvedValueOnce({ data: mockZipCodeData2 })
        .mockResolvedValueOnce({ data: mockZipCodeData2 })
        .mockResolvedValueOnce({ data: mockOsrmResponse });

      const result = await externalApiService.calculateDistance('01310100', '20040002');

      expect(result).toBe(360);
    });

    it('should throw error when unable to calculate distance', async () => {
      const mockZipCodeData1 = {
        cep: '01310100',
        location: {
          coordinates: {
            latitude: -23.561684,
            longitude: -46.655981,
          },
        },
      };

      const mockZipCodeData2 = {
        cep: '20040002',
        location: {
          coordinates: {
            latitude: -22.9035,
            longitude: -43.2096,
          },
        },
      };

      const mockOsrmResponse = {
        code: 'NoRoute',
        routes: [],
      };

      (axios.get as jest.Mock)
        .mockResolvedValueOnce({ data: mockZipCodeData1 })
        .mockResolvedValueOnce({ data: mockZipCodeData1 })
        .mockResolvedValueOnce({ data: mockZipCodeData2 })
        .mockResolvedValueOnce({ data: mockZipCodeData2 })
        .mockResolvedValueOnce({ data: mockOsrmResponse });

      await expect(externalApiService.calculateDistance('01310100', '20040002')).rejects.toThrow(
        new ValidationError('Unable to calculate distance')
      );
    });
  });
});
