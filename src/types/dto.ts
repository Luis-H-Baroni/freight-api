import { UserRole } from '../types';

export interface UserDTO {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserWithoutPassword {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
}
