import { Request, Response, NextFunction } from 'express';
import { FreightService, CalculateFreightRequest } from '../services/freight-service';
import { sendSuccess } from '../../../utils/response-helpers';

export class FreightController {
  private freightService: FreightService;

  constructor(freightService: FreightService = new FreightService()) {
    this.freightService = freightService;
  }

  async calculateFreight(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const calculateRequest: CalculateFreightRequest = req.body;

      const result = await this.freightService.calculateFreight(calculateRequest);

      sendSuccess(res, result, 200, 'Freight calculated successfully');
    } catch (error) {
      next(error);
    }
  }

  async getFreightTypes(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const types = await this.freightService.getFreightTypes();

      sendSuccess(res, { freightTypes: types }, 200);
    } catch (error) {
      next(error);
    }
  }
}
