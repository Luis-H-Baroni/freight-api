import { AuthService, LoginCredentials } from '../../../../src/features/auth/services/auth-service';
import { AppDataSource } from '../../../../src/config/database';
import { UserModel } from '../../../../src/features/users/models/user-model';
import { ValidationError, UnauthorizedError } from '../../../../src/utils/errors';
import { UserRole } from '../../../../src/types';
import * as bcrypt from 'bcryptjs';

jest.mock('../../../../src/config/database', () => ({
  AppDataSource: {
    getRepository: jest.fn(),
  },
}));

jest.mock('bcryptjs', () => ({
  compare: jest.fn(),
  hash: jest.fn(),
}));

describe('AuthService', () => {
  let authService: AuthService;
  let mockUserRepository: any;

  beforeEach(() => {
    mockUserRepository = {
      findOne: jest.fn(),
    };

    (AppDataSource.getRepository as jest.Mock).mockReturnValue(mockUserRepository);

    authService = new AuthService();

    jest.clearAllMocks();
  });

  describe('login', () => {
    it('should login user with valid credentials', async () => {
      const credentials: LoginCredentials = {
        identifier: 'john@example.com',
        password: 'password123',
        type: 'user',
      };

      const user = new UserModel();
      user.id = 1;
      user.name = 'John Doe';
      user.email = 'john@example.com';
      user.password = 'hashed_password';
      user.role = UserRole.USER;

      mockUserRepository.findOne.mockResolvedValue(user);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);

      const result = await authService.login(credentials);

      expect(result.token).toBeDefined();
      expect(result.user.id).toBe(1);
      expect(result.user.name).toBe('John Doe');
      expect(result.user.role).toBe(UserRole.USER);
    });

    it('should throw error for non-existent user', async () => {
      const credentials: LoginCredentials = {
        identifier: 'nonexistent@example.com',
        password: 'password123',
        type: 'user',
      };

      mockUserRepository.findOne.mockResolvedValue(null);

      await expect(authService.login(credentials)).rejects.toThrow(
        new UnauthorizedError('Invalid credentials')
      );
    });

    it('should throw error for invalid password', async () => {
      const credentials: LoginCredentials = {
        identifier: 'john@example.com',
        password: 'wrong_password',
        type: 'user',
      };

      const user = new UserModel();
      user.id = 1;
      user.email = 'john@example.com';
      user.password = 'hashed_password';

      mockUserRepository.findOne.mockResolvedValue(user);
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      await expect(authService.login(credentials)).rejects.toThrow(
        new UnauthorizedError('Invalid credentials')
      );
    });

    it('should validate required fields', async () => {
      const credentials = {
        identifier: 'john@example.com',
        password: 'password123',
      } as any;

      await expect(authService.login(credentials)).rejects.toThrow('Missing required fields: type');
    });

    it('should validate auth type', async () => {
      const credentials: LoginCredentials = {
        identifier: 'john@example.com',
        password: 'password123',
        type: 'invalid' as any,
      };

      await expect(authService.login(credentials)).rejects.toThrow(
        'Invalid type. Must be "user" or "employee"'
      );
    });
  });

  describe('hashPassword', () => {
    it('should hash password', async () => {
      const hashedPassword = 'hashed_$2a$10$hashed';
      (bcrypt.hash as jest.Mock).mockResolvedValue(hashedPassword);

      const result = await authService.hashPassword('password123');

      expect(result).toBe(hashedPassword);
      expect(bcrypt.hash).toHaveBeenCalledWith('password123', 10);
    });
  });
});
