import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/auth-service';

export interface LoginRequest {
  identifier: string;
  password: string;
  type: 'user' | 'employee';
}

export class AuthController {
  private authService: AuthService;

  constructor(authService: AuthService = new AuthService()) {
    this.authService = authService;
  }

  async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { identifier, password, type } = req.body as LoginRequest;

      const result = await this.authService.login({ identifier, password, type });

      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }
}
