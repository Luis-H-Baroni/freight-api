import {
  UserService,
  RegisterUserData,
  UpdateUserData,
} from '../../../../src/features/users/services/user-service';
import { AppDataSource } from '../../../../src/config/database';
import { UserModel } from '../../../../src/features/users/models/user-model';
import { ValidationError, NotFoundError, ConflictError } from '../../../../src/utils/errors';
import { AuthRequest } from '../../../../src/middleware/auth-middleware';
import { UserRole } from '../../../../src/types/enums';

jest.mock('bcryptjs', () => ({
  hash: jest.fn(),
}));

jest.mock('../../../../src/config/database', () => ({
  AppDataSource: {
    getRepository: jest.fn(),
  },
}));

describe('UserService', () => {
  let userService: UserService;
  let mockUserRepository: any;

  beforeEach(() => {
    mockUserRepository = {
      findOne: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
    };

    (AppDataSource.getRepository as jest.Mock).mockReturnValue(mockUserRepository);

    userService = new UserService();

    jest.clearAllMocks();
  });

  describe('registerUser', () => {
    it('should register new user successfully', async () => {
      const userData: RegisterUserData = {
        name: 'John Doe',
        phone: '1234567890',
        email: 'john@example.com',
        password: 'password123',
      };

      mockUserRepository.findOne.mockResolvedValue(null);
      mockUserRepository.create.mockReturnValue({
        name: userData.name,
        phone: userData.phone,
        email: userData.email,
        password: 'hashed_password',
        role: UserRole.USER,
      });
      mockUserRepository.save.mockResolvedValue({
        id: 1,
        ...userData,
        password: 'hashed_password',
        role: UserRole.USER,
      });

      const result = await userService.registerUser(userData);

      expect(result.id).toBe(1);
      expect(result.name).toBe('John Doe');
      expect(result.email).toBe('john@example.com');
    });

    it('should throw error if email already exists', async () => {
      const userData: RegisterUserData = {
        name: 'John Doe',
        phone: '1234567890',
        email: 'john@example.com',
        password: 'password123',
      };

      mockUserRepository.findOne.mockResolvedValue({ id: 1, email: userData.email });

      await expect(userService.registerUser(userData)).rejects.toThrow(
        new ConflictError('User with this email already exists')
      );
    });
  });

  describe('getUserById', () => {
    it('should return user by id', async () => {
      const user = new UserModel();
      user.id = 1;
      user.name = 'John Doe';
      user.email = 'john@example.com';

      mockUserRepository.findOne.mockResolvedValue(user);

      const result = await userService.getUserById(1);

      expect(result.id).toBe(1);
      expect(result.name).toBe('John Doe');
    });

    it('should throw error if user not found', async () => {
      mockUserRepository.findOne.mockResolvedValue(null);

      await expect(userService.getUserById(999)).rejects.toThrow(
        new NotFoundError('User not found')
      );
    });
  });

  describe('updateUser', () => {
    it('should throw error for empty update data', async () => {
      const updateData: UpdateUserData = {};

      await expect(userService.updateUser(1, updateData)).rejects.toThrow('No fields to update');
    });

    it('should update user successfully', async () => {
      const user = new UserModel();
      user.id = 1;
      user.name = 'John Doe';
      user.email = 'john@example.com';
      user.phone = '1234567890';
      user.role = UserRole.USER;

      mockUserRepository.findOne.mockResolvedValueOnce(user).mockResolvedValueOnce(null);
      mockUserRepository.save.mockResolvedValue({
        ...user,
        name: 'Jane Doe',
        phone: '9876543210',
      });

      const updateData: UpdateUserData = {
        name: 'Jane Doe',
        phone: '9876543210',
      };

      const result = await userService.updateUser(1, updateData);

      expect(result.name).toBe('Jane Doe');
      expect(result.phone).toBe('9876543210');
    });

    it('should throw error if email already in use', async () => {
      const user = new UserModel();
      user.id = 1;
      user.name = 'John Doe';
      user.email = 'john@example.com';

      mockUserRepository.findOne.mockResolvedValueOnce(user).mockResolvedValueOnce({ id: 2 });

      const updateData: UpdateUserData = {
        email: 'existing@example.com',
      };

      await expect(userService.updateUser(1, updateData)).rejects.toThrow(
        new ConflictError('Email already in use')
      );
    });
  });

  describe('getCurrentUser', () => {
    it('should return current user', async () => {
      const user = new UserModel();
      user.id = 1;
      user.name = 'John Doe';
      user.email = 'john@example.com';

      mockUserRepository.findOne.mockResolvedValue(user);

      const mockReq: Partial<AuthRequest> = {
        userId: 1,
      };

      const result = await userService.getCurrentUser(mockReq as AuthRequest);

      expect(result.id).toBe(1);
      expect(result.name).toBe('John Doe');
    });

    it('should throw error if user not authenticated', async () => {
      const mockReq: Partial<AuthRequest> = {};

      await expect(userService.getCurrentUser(mockReq as AuthRequest)).rejects.toThrow(
        new ValidationError('User not authenticated')
      );
    });
  });
});
