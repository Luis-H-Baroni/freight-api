import bcrypt from 'bcryptjs';
import { AppDataSource } from '../../../config/database';
import { UserModel } from '../../users/models/user-model';
import { jwtConfig } from '../../../config/jwt-config';
import { UnauthorizedError, Logger } from '../../../utils';
import { ValidationService } from '../../../utils/validation-service';
import { UserRole, JwtPayload } from '../../../types';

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
    role: UserRole;
  };
}

export class AuthService {
  private userRepository = AppDataSource.getRepository(UserModel);
  private validationService: ValidationService;

  constructor(validationService?: ValidationService) {
    this.validationService = validationService || new ValidationService();
  }

  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    this.validationService.validateRequiredFields(
      credentials as unknown as Record<string, unknown>,
      ['identifier', 'password', 'type']
    );
    this.validationService.validateAuthType(credentials.type);

    const user = await this.userRepository.findOne({ where: { email: credentials.identifier } });

    if (!user) {
      Logger.warn('Login failed: User not found', {
        identifier: credentials.identifier,
      });
      throw new UnauthorizedError('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(credentials.password, user.password);

    if (!isPasswordValid) {
      Logger.warn('Login failed: Invalid password', {
        userId: user.id,
      });
      throw new UnauthorizedError('Invalid credentials');
    }

    const payload: JwtPayload = {
      id: user.id,
      role: user.role,
    };

    const token = jwtConfig.signToken(payload);

    Logger.info('User logged in successfully', {
      userId: user.id,
      role: user.role,
    });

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
