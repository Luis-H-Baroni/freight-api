import { UserRole } from './enums';

export interface JwtPayload {
  id: number;
  role: UserRole;
  iat?: number;
  exp?: number;
}

export interface ZipCodeData {
  cep: string;
  state: string;
  city: string;
  neighborhood: string;
  street: string;
  service: string;
  location?: {
    coordinates: {
      longitude: number;
      latitude: number;
    };
  };
}

export interface Coordinates {
  longitude: number;
  latitude: number;
}

export interface OsrmResponse {
  code: string;
  routes: Array<{
    distance: number;
    duration: number;
  }>;
}

export interface OrderQueryOptions {
  userId?: number;
  status?: string;
  page?: number;
  limit?: number;
}

export interface PaginationOptions {
  page: number;
  limit: number;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface OrderByOptions {
  field: string;
  direction: 'ASC' | 'DESC';
}
