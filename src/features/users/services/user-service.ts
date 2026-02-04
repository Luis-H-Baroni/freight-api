import bcrypt from 'bcryptjs';
import { AppDataSource } from '../../../config/database';
import { UserModel } from '../models/user-model';
import { ConflictError, NotFoundError, UnauthorizedError, Logger } from '../../../utils';
import { AuthRequest } from '../../../middleware/auth-middleware';
import { UserRole, UserWithoutPassword } from '../../../types';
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

  async registerUser(userData: RegisterUserData): Promise<UserWithoutPassword> {
    const existingUser = await this.userRepository.findOne({
      where: { email: userData.email },
    });

    if (existingUser) {
      Logger.warn('Registration failed: Email already exists', {
        email: userData.email,
      });
      throw new ConflictError('User with this email already exists');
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

    Logger.info('New user registered', {
      userId: savedUser.id,
      email: savedUser.email,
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
      throw new NotFoundError('User not found');
    }

    return user;
  }

  async updateUser(userId: number, updateData: UpdateUserData): Promise<UserWithoutPassword> {
    this.validationService.validateNotEmpty(updateData as unknown as Record<string, unknown>);

    const user = await this.getUserById(userId);

    if (updateData.email && updateData.email !== user.email) {
      const existingUser = await this.userRepository.findOne({
        where: { email: updateData.email },
      });

      if (existingUser) {
        Logger.warn('Update failed: Email already in use', {
          email: updateData.email,
        });
        throw new ConflictError('Email already in use');
      }
    }

    Object.assign(user, updateData);

    const updatedUser = await this.userRepository.save(user);

    Logger.info('User profile updated', {
      userId: updatedUser.id,
      email: updatedUser.email,
    });

    return {
      id: updatedUser.id,
      name: updatedUser.name,
      email: updatedUser.email,
      phone: updatedUser.phone,
      role: updatedUser.role,
    };
  }

  async getCurrentUser(req: AuthRequest): Promise<UserWithoutPassword> {
    if (!req.userId) {
      throw new UnauthorizedError('User not authenticated');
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

export { UserWithoutPassword } from '../../../types';
