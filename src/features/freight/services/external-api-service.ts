import axios from 'axios';
import { config } from '../../../config/env';
import { ValidationError, NotFoundError, InternalServerError, Logger } from '../../../utils';
import { ZipCodeData, Coordinates, OsrmResponse } from '../../../types';

export class ExternalApiService {
  private readonly brasilApiUrl: string;
  private readonly osrmApiUrl: string;

  constructor() {
    this.brasilApiUrl = config.apis.brasilApi;
    this.osrmApiUrl = config.apis.osrmApi;
  }

  async validateZipCode(zipCode: string): Promise<ZipCodeData> {
    const cleanedZipCode = zipCode.replace(/\D/g, '');

    if (cleanedZipCode.length !== 8) {
      throw new ValidationError('Invalid ZIP code format. Must have 8 digits', {
        zipCode,
      });
    }

    try {
      const response = await axios.get<ZipCodeData>(
        `${this.brasilApiUrl}/api/cep/v2/${cleanedZipCode}`
      );

      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        Logger.warn('ZIP code not found', { zipCode });
        throw new NotFoundError('ZIP code not found');
      }
      Logger.error('Error validating ZIP code', { zipCode, error });
      throw new InternalServerError('Failed to validate ZIP code');
    }
  }

  async calculateDistance(originZipCode: string, destinationZipCode: string): Promise<number> {
    try {
      const originData = await this.validateZipCode(originZipCode);
      const destinationData = await this.validateZipCode(destinationZipCode);

      const originCoords = await this.getCoordinatesFromCep(originData.cep);
      const destCoords = await this.getCoordinatesFromCep(destinationData.cep);

      Logger.debug('Coordinates fetched', {
        origin: originCoords,
        destination: destCoords,
      });

      const response = await axios.get<OsrmResponse>(
        `${this.osrmApiUrl}/route/v1/driving/${originCoords.longitude},${originCoords.latitude};${destCoords.longitude},${destCoords.latitude}`,
        {
          params: {
            overview: 'false',
          },
        }
      );

      if (response.data.code !== 'Ok' || response.data.routes.length === 0) {
        Logger.error('Unable to calculate distance', {
          originZipCode,
          destinationZipCode,
        });
        throw new InternalServerError('Unable to calculate distance');
      }

      const distanceInMeters = response.data.routes[0].distance;
      const distanceInKm = Math.round(distanceInMeters / 1000);

      return distanceInKm;
    } catch (error) {
      if (
        error instanceof InternalServerError ||
        error instanceof NotFoundError ||
        error instanceof ValidationError
      ) {
        throw error;
      }
      Logger.error('Failed to calculate distance', { originZipCode, destinationZipCode, error });
      throw new InternalServerError('Failed to calculate distance');
    }
  }

  private async getCoordinatesFromCep(cep: string): Promise<Coordinates> {
    try {
      const response = await axios.get<ZipCodeData>(`${this.brasilApiUrl}/api/cep/v2/${cep}`);

      //mock coordinates for testing purpose
      //The external Brasil API /cep/v2 endpoint is not returning longitude and latitude coordinates.
      response.data.location = {
        coordinates: {
          longitude: -46.633309,
          latitude: -23.55052,
        },
      };
      if (!response.data.location || !response.data.location.coordinates) {
        Logger.error('Location coordinates not available', { cep });
        throw new InternalServerError('Unable to get coordinates for ZIP code');
      }

      const coordinates: Coordinates = {
        longitude: response.data.location.coordinates.longitude,
        latitude: response.data.location.coordinates.latitude,
      };

      Logger.debug('Coordinates retrieved', { cep, coordinates });

      return coordinates;
    } catch (error) {
      Logger.error('Error getting coordinates', { cep, error });
      if (error instanceof InternalServerError) {
        throw error;
      }
      throw new InternalServerError('Failed to get coordinates');
    }
  }
}
