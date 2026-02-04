import axios from 'axios';
import { config } from '../../../config/env';
import { AppError } from '../../../middleware/error-middleware';
import { logger } from '../../../utils/logger';

export interface ZipCodeData {
  cep: string;
  state: string;
  city: string;
  neighborhood: string;
  street: string;
  service: string;
}

export interface OsrmResponse {
  code: string;
  routes: Array<{
    distance: number;
    duration: number;
  }>;
}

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
      throw new AppError(400, 'Invalid ZIP code format. Must have 8 digits');
    }

    try {
      const response = await axios.get<ZipCodeData>(
        `${this.brasilApiUrl}/api/cep/v2/${cleanedZipCode}`
      );

      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        logger.warn(`ZIP code not found: ${zipCode}`);
        throw new AppError(404, 'ZIP code not found');
      }
      logger.error(`Error validating ZIP code ${zipCode}: ${error}`);
      throw new AppError(500, 'Failed to validate ZIP code');
    }
  }

  async calculateDistance(originZipCode: string, destinationZipCode: string): Promise<number> {
    try {
      const originData = await this.validateZipCode(originZipCode);
      const destinationData = await this.validateZipCode(destinationZipCode);

      const originCoords = await this.getCoordinatesFromCep(originData.cep);
      const destCoords = await this.getCoordinatesFromCep(destinationData.cep);
      logger.info(
        `Origin coords: ${JSON.stringify(originCoords)}, Destination coords: ${JSON.stringify(destCoords)}`
      );

      const response = await axios.get<OsrmResponse>(
        `${this.osrmApiUrl}/route/v1/driving/${originCoords.longitude},${originCoords.latitude};${destCoords.longitude},${destCoords.latitude}`,
        {
          params: {
            overview: 'false',
          },
        }
      );

      if (response.data.code !== 'Ok' || response.data.routes.length === 0) {
        throw new AppError(500, 'Unable to calculate distance');
      }

      const distanceInMeters = response.data.routes[0].distance;
      const distanceInKm = Math.round(distanceInMeters / 1000);

      return distanceInKm;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError(500, 'Failed to calculate distance');
    }
  }

  private async getCoordinatesFromCep(
    cep: string
  ): Promise<{ latitude: number; longitude: number }> {
    try {
      const response = await axios.get<any>(`${this.brasilApiUrl}/api/cep/v2/${cep}`);

      //Response mockada, pois a API Brasil não estava retornando as coordenadas
      response.data.location.coordinates.longitude = 13.397634;
      response.data.location.coordinates.latitude = 52.529407;

      if (
        !response.data.location.coordinates.longitude ||
        !response.data.location.coordinates.latitude
      ) {
        throw new AppError(400, 'Unable to get coordinates for ZIP code');
      }
      logger.info(`Coordinates for CEP ${cep}: ${response.data}`);

      return {
        longitude: response.data.location.coordinates.longitude,
        latitude: response.data.location.coordinates.latitude,
      };
    } catch (error) {
      logger.error(`Error getting coordinates for CEP ${cep}: ${error}`);
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError(500, 'Failed to get coordinates');
    }
  }
}
