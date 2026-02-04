import { Request, Response, NextFunction } from 'express';
import { FreightService, CalculateFreightRequest } from '../services/freight-service';

export class FreightController {
  private freightService: FreightService;

  constructor(freightService: FreightService = new FreightService()) {
    this.freightService = freightService;
  }

  async calculateFreight(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const calculateRequest: CalculateFreightRequest = req.body;

      const result = await this.freightService.calculateFreight(calculateRequest);

      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async getFreightTypes(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const types = await this.freightService.getFreightTypes();

      res.status(200).json({ freightTypes: types });
    } catch (error) {
      next(error);
    }
  }
}
