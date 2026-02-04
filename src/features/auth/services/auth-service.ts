import bcrypt from 'bcryptjs';
import { AppDataSource } from '../../../config/database';
import { UserModel } from '../../users/models/user-model';
import { jwtConfig } from '../../../config/jwt-config';
import { AppError } from '../../../middleware/error-middleware';
import { logger } from '../../../utils/logger';
import { ValidationService } from '../../../utils/validation-service';

export interface LoginCredentials {
  identifier: string;
  password: string;
  type: 'user' | 'employee';
}

export interface AuthResponse {
  token: string;
  user: {
    id: number;
    name: string;
    role: string;
  };
}

export class AuthService {
  private userRepository = AppDataSource.getRepository(UserModel);
  private validationService: ValidationService;

  constructor(validationService?: ValidationService) {
    this.validationService = validationService || new ValidationService();
  }

  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    this.validationService.validateRequiredFields(credentials, ['identifier', 'password', 'type']);
    this.validationService.validateAuthType(credentials.type);

    const user = await this.userRepository.findOne({ where: { email: credentials.identifier } });

    if (!user) {
      logger.warn(`Login failed for user: ${credentials.identifier}`, {
        identifier: credentials.identifier,
      });
      throw new AppError(401, 'Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(credentials.password, user.password);

    if (!isPasswordValid) {
      logger.warn(`Invalid password for user: ${user.email}`, { userId: user.id });
      throw new AppError(401, 'Invalid credentials');
    }

    const token = jwtConfig.signToken({
      id: user.id,
      role: user.role,
    });

    logger.info(`User logged in: ${user.email}`, { userId: user.id, role: user.role });

    return {
      token,
      user: {
        id: user.id,
        name: user.name,
        role: user.role,
      },
    };
  }

  async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 10);
  }
}
