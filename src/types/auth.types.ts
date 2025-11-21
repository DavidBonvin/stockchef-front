// Types pour l'authentification basés sur le backend StockChef

export type UserRole = 'ROLE_EMPLOYEE' | 'ROLE_CHEF' | 'ROLE_ADMIN' | 'ROLE_DEVELOPER';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  originalRole: UserRole;
  active: boolean;
  createdAt: string;
  updatedAt?: string | null;
  createdBy: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface RegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

export interface RegisterResponse {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  originalRole: UserRole;
  active: boolean;
  createdAt: string;
  updatedAt?: string | null;
  createdBy: string;
}

export interface ApiResponse<T = unknown> {
  data?: T;
  error?: string;
  message?: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface ResetPasswordRequest {
  newPassword: string;
  confirmPassword: string;
}

export interface UpdateUserRequest {
  firstName?: string;
  lastName?: string;
  email?: string;
}

export interface UserFilters {
  role?: UserRole;
  active?: boolean;
  page?: number;
  limit?: number;
}

export interface UsersResponse {
  users: User[];
  total: number;
  page: number;
  limit: number;
}