import { Request, Response, NextFunction } from 'express';
import {
  UserService,
  RegisterUserData,
  UpdateUserData,
  UserWithoutPassword,
} from '../services/user-service';
import { AuthRequest } from '../../../middleware/auth-middleware';
import { sendSuccess } from '../../../utils/response-helpers';
import { UnauthorizedError } from '../../../utils/errors';

export class UserController {
  private userService: UserService;

  constructor(userService: UserService = new UserService()) {
    this.userService = userService;
  }

  async register(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userData: RegisterUserData = req.body;

      const user: UserWithoutPassword = await this.userService.registerUser(userData);

      sendSuccess(res, user, 201, 'User registered successfully');
    } catch (error) {
      next(error);
    }
  }

  async getCurrentUser(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const user: UserWithoutPassword = await this.userService.getCurrentUser(req);

      sendSuccess(res, user, 200);
    } catch (error) {
      next(error);
    }
  }

  async updateUser(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.userId) {
        throw new UnauthorizedError('User not authenticated');
      }

      const updateData: UpdateUserData = req.body;

      const user: UserWithoutPassword = await this.userService.updateUser(req.userId, updateData);

      sendSuccess(res, user, 200, 'User updated successfully');
    } catch (error) {
      next(error);
    }
  }
}
