import { Request, Response, NextFunction } from 'express';
import { UserService } from '../services/user-service';
import { RegisterUserData, UpdateUserData } from '../services/user-service';
import { AuthRequest } from '../../../middleware/auth-middleware';

export class UserController {
  private userService: UserService;

  constructor(userService: UserService = new UserService()) {
    this.userService = userService;
  }

  async register(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userData: RegisterUserData = req.body;

      const user = await this.userService.registerUser(userData);

      res.status(201).json(user);
    } catch (error) {
      next(error);
    }
  }

  async getCurrentUser(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = await this.userService.getCurrentUser(req);

      res.status(200).json(user);
    } catch (error) {
      next(error);
    }
  }

  async updateUser(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.userId) {
        res.status(401).json({ error: 'User not authenticated' });
        return;
      }

      const updateData: UpdateUserData = req.body;

      const user = await this.userService.updateUser(req.userId, updateData);

      res.status(200).json(user);
    } catch (error) {
      next(error);
    }
  }
}
