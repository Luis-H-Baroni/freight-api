import { ExternalApiService } from './external-api-service';
import { FreightType } from '../../../types';
import { ValidationError, InternalServerError } from '../../../utils';
import { ValidationService } from '../../../utils/validation-service';

export interface CalculateFreightRequest {
  originZipCode: string;
  destinationZipCode: string;
  weight: number;
  freightType: FreightType;
}

export interface FreightCalculationResponse {
  originZipCode: string;
  destinationZipCode: string;
  weight: number;
  freightType: FreightType;
  distance: number;
  price: number;
  originData: {
    city: string;
    state: string;
  };
  destinationData: {
    city: string;
    state: string;
  };
}

export class FreightService {
  private static readonly NORMAL_RATE = 5;
  private static readonly SEDEX_RATE = 10;
  private static readonly SEDEX10_RATE = 15;
  private externalApiService: ExternalApiService;
  private validationService: ValidationService;

  constructor(
    externalApiService: ExternalApiService = new ExternalApiService(),
    validationService: ValidationService = new ValidationService()
  ) {
    this.externalApiService = externalApiService;
    this.validationService = validationService;
  }

  async calculateFreight(request: CalculateFreightRequest): Promise<FreightCalculationResponse> {
    const requiredFields: (keyof CalculateFreightRequest)[] = [
      'originZipCode',
      'destinationZipCode',
      'weight',
      'freightType',
    ];
    this.validationService.validateRequiredFields(
      request as unknown as Record<string, unknown>,
      requiredFields
    );

    if (request.weight <= 0) {
      throw new ValidationError('Weight must be greater than 0', {
        weight: request.weight,
      });
    }

    const validFreightTypes = Object.values(FreightType);
    if (!validFreightTypes.includes(request.freightType)) {
      throw new ValidationError('Invalid freight type', {
        freightType: request.freightType,
        validTypes: validFreightTypes,
      });
    }

    const originData = await this.externalApiService.validateZipCode(request.originZipCode);
    const destinationData = await this.externalApiService.validateZipCode(
      request.destinationZipCode
    );

    const distance = await this.externalApiService.calculateDistance(
      request.originZipCode,
      request.destinationZipCode
    );

    const price = this.calculatePrice(distance, request.weight, request.freightType);

    if (price <= 0) {
      throw new InternalServerError('Failed to calculate freight price');
    }

    return {
      originZipCode: request.originZipCode,
      destinationZipCode: request.destinationZipCode,
      weight: request.weight,
      freightType: request.freightType,
      distance,
      price,
      originData: {
        city: originData.city,
        state: originData.state,
      },
      destinationData: {
        city: destinationData.city,
        state: destinationData.state,
      },
    };
  }

  getFreightTypes(): FreightType[] {
    return Object.values(FreightType);
  }

  private calculatePrice(distance: number, weight: number, freightType: FreightType): number {
    const rate =
      freightType === FreightType.Normal
        ? FreightService.NORMAL_RATE
        : freightType === FreightType.Sedex
          ? FreightService.SEDEX_RATE
          : FreightService.SEDEX10_RATE;

    return distance * weight + rate;
  }
}
