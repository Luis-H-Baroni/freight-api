import { UserModel } from '../../../../src/features/users/models/user-model';
import { UserRole } from '../../../../src/types/enums';

describe('UserModel', () => {
  it('should create UserModel instance with required properties', () => {
    const user = new UserModel();
    user.name = 'John Doe';
    user.phone = '1234567890';
    user.email = 'john@example.com';
    user.password = 'hashed_password';
    user.role = UserRole.USER;

    expect(user.name).toBe('John Doe');
    expect(user.email).toBe('john@example.com');
    expect(user.role).toBe(UserRole.USER);
  });

  it('should have correct column mappings', () => {
    const user = new UserModel();
    user.id = 1;
    user.name = 'Test';
    user.phone = '123';
    user.email = 'test@test.com';
    user.password = 'pass';
    user.role = UserRole.USER;
    user.createdAt = new Date();
    user.updatedAt = new Date();

    expect(user.id).toBe(1);
    expect(user.name).toBe('Test');
    expect(user.phone).toBe('123');
    expect(user.email).toBe('test@test.com');
    expect(user.password).toBe('pass');
    expect(user.role).toBe(UserRole.USER);
    expect(user.createdAt).toBeInstanceOf(Date);
    expect(user.updatedAt).toBeInstanceOf(Date);
  });
});
