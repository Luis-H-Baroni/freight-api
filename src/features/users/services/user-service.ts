import bcrypt from 'bcryptjs';
import { AppDataSource } from '../../../config/database';
import { UserModel } from '../models/user-model';
import { AppError } from '../../../middleware/error-middleware';
import { AuthRequest } from '../../../middleware/auth-middleware';
import { UserRole } from '../../../types/enums';
import { logger } from '../../../utils/logger';
import { ValidationService } from '../../../utils/validation-service';

export interface RegisterUserData {
  name: string;
  phone: string;
  email: string;
  password: string;
  role?: UserRole;
}

export interface UpdateUserData {
  name?: string;
  phone?: string;
  email?: string;
}

export class UserService {
  private userRepository = AppDataSource.getRepository(UserModel);
  private validationService: ValidationService;

  constructor(validationService?: ValidationService) {
    this.validationService = validationService || new ValidationService();
  }

  async registerUser(userData: RegisterUserData): Promise<{
    id: number;
    name: string;
    email: string;
    phone: string;
    role: string;
  }> {
    const existingUser = await this.userRepository.findOne({
      where: { email: userData.email },
    });

    if (existingUser) {
      logger.warn(`Registration failed - email already exists: ${userData.email}`);
      throw new AppError(400, 'User with this email already exists');
    }

    const hashedPassword = await bcrypt.hash(userData.password, 10);

    const newUser = this.userRepository.create({
      name: userData.name,
      phone: userData.phone,
      email: userData.email,
      password: hashedPassword,
      role: userData.role || UserRole.USER,
    });

    const savedUser = await this.userRepository.save(newUser);

    logger.info(`New user registered: ${savedUser.email}`, {
      userId: savedUser.id,
      name: savedUser.name,
    });

    return {
      id: savedUser.id,
      name: savedUser.name,
      email: savedUser.email,
      phone: savedUser.phone,
      role: savedUser.role,
    };
  }

  async getUserById(userId: number): Promise<UserModel> {
    const user = await this.userRepository.findOne({ where: { id: userId } });

    if (!user) {
      throw new AppError(404, 'User not found');
    }

    return user;
  }

  async updateUser(
    userId: number,
    updateData: UpdateUserData
  ): Promise<{
    id: number;
    name: string;
    email: string;
    phone: string;
    role: string;
  }> {
    this.validationService.validateNotEmpty(updateData);

    const user = await this.getUserById(userId);

    if (updateData.email && updateData.email !== user.email) {
      const existingUser = await this.userRepository.findOne({
        where: { email: updateData.email },
      });

      if (existingUser) {
        logger.warn(`Update failed - email already in use: ${updateData.email}`);
        throw new AppError(400, 'Email already in use');
      }
    }

    Object.assign(user, updateData);

    const updatedUser = await this.userRepository.save(user);

    logger.info(`User profile updated: ${updatedUser.email}`, { userId: updatedUser.id });

    return {
      id: updatedUser.id,
      name: updatedUser.name,
      email: updatedUser.email,
      phone: updatedUser.phone,
      role: updatedUser.role,
    };
  }

  async getCurrentUser(req: AuthRequest): Promise<{
    id: number;
    name: string;
    email: string;
    phone: string;
    role: string;
  }> {
    if (!req.userId) {
      throw new AppError(401, 'User not authenticated');
    }

    const user = await this.getUserById(req.userId);

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
    };
  }
}
