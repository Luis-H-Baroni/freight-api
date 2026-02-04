import { Request, Response, NextFunction } from 'express';
import { AuthService, AuthResponse } from '../services/auth-service';
import { sendSuccess } from '../../../utils/response-helpers';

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

      const result: AuthResponse = await this.authService.login({ identifier, password, type });

      sendSuccess(res, result, 200, 'Login successful');
    } catch (error) {
      next(error);
    }
  }
}
