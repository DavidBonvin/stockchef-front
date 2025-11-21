import { ApiService } from './api.service';
import type { 
  User, 
  UpdateUserRequest, 
  ChangePasswordRequest, 
  ResetPasswordRequest,
  UserFilters 
} from '../types/auth.types';

export class UserService {
  private apiService: ApiService;

  constructor() {
    this.apiService = new ApiService();
  }

  /**
   * Obtiene todos los usuarios (solo admins)
   */
  async getAllUsers(token: string, filters?: UserFilters): Promise<User[]> {
    const queryParams = new URLSearchParams();
    
    if (filters?.role) {
      queryParams.append('role', filters.role);
    }
    
    if (filters?.active !== undefined) {
      queryParams.append('active', filters.active.toString());
    }
    
    if (filters?.page) {
      queryParams.append('page', filters.page.toString());
    }
    
    if (filters?.limit) {
      queryParams.append('limit', filters.limit.toString());
    }

    const queryString = queryParams.toString();
    const endpoint = queryString ? `/users?${queryString}` : '/users';

    try {
      const response = await this.apiService.getAuthenticated<User[]>(endpoint, token);
      return response;
    } catch (error) {
      if (error instanceof Error && error.message.includes('403')) {
        throw new Error('Forbidden');
      }
      throw error;
    }
  }

  /**
   * Obtiene un usuario por ID
   */
  async getUserById(userId: string, token: string): Promise<User> {
    try {
      const response = await this.apiService.getAuthenticated<User>(`/users/${userId}`, token);
      return response;
    } catch (error) {
      if (error instanceof Error) {
        if (error.message.includes('403')) {
          throw new Error('Forbidden');
        }
        if (error.message.includes('404')) {
          throw new Error('User not found');
        }
      }
      throw error;
    }
  }

  /**
   * Actualiza un usuario
   */
  async updateUser(userId: string, updateData: UpdateUserRequest, token: string): Promise<User> {
    // Valider l'email s'il est fourni
    if (updateData.email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(updateData.email)) {
        throw new Error('Invalid email format');
      }
    }

    try {
      const response = await this.apiService.putAuthenticated<User>(`/users/${userId}`, updateData, token);
      return response;
    } catch (error) {
      if (error instanceof Error) {
        if (error.message.includes('403')) {
          throw new Error('Forbidden');
        }
        if (error.message.includes('Email already exists')) {
          throw new Error('Email already exists');
        }
        if (error.message.includes('Invalid email format')) {
          throw new Error('Invalid email format');
        }
      }
      throw error;
    }
  }

  /**
   * Cambia la contraseña de un usuario específico
   */
  async changePassword(userId: string, passwordData: ChangePasswordRequest, token: string): Promise<void> {
    // Valider que les mots de passe correspondent
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      throw new Error('Passwords do not match');
    }

    // Valider la force du mot de passe
    if (passwordData.newPassword.length < 8) {
      throw new Error('Password too weak');
    }

    try {
      await this.apiService.putAuthenticated(`/users/${userId}/password`, passwordData, token);
    } catch (error) {
      if (error instanceof Error) {
        if (error.message.includes('403')) {
          throw new Error('Forbidden');
        }
        if (error.message.includes('Invalid current password')) {
          throw new Error('Invalid current password');
        }
        if (error.message.includes('Passwords do not match')) {
          throw new Error('Passwords do not match');
        }
        if (error.message.includes('Password too weak')) {
          throw new Error('Password too weak');
        }
      }
      throw error;
    }
  }

  /**
   * Reset de contraseña por administrador
   */
  async resetPasswordByAdmin(userId: string, resetData: ResetPasswordRequest, token: string): Promise<void> {
    // Valider que les mots de passe correspondent
    if (resetData.newPassword !== resetData.confirmPassword) {
      throw new Error('Passwords do not match');
    }

    // Valider la force du mot de passe
    if (resetData.newPassword.length < 8) {
      throw new Error('Password too weak');
    }

    try {
      await this.apiService.postAuthenticated(`/users/${userId}/reset-password`, resetData, token);
    } catch (error) {
      if (error instanceof Error) {
        if (error.message.includes('403')) {
          throw new Error('Forbidden');
        }
        if (error.message.includes('Passwords do not match')) {
          throw new Error('Passwords do not match');
        }
        if (error.message.includes('Password too weak')) {
          throw new Error('Password too weak');
        }
      }
      throw error;
    }
  }

  /**
   * Cambia la contraseña del usuario autenticado
   */
  async changeOwnPassword(passwordData: ChangePasswordRequest, token: string): Promise<void> {
    // Valider que les mots de passe correspondent
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      throw new Error('Passwords do not match');
    }

    // Valider la force du mot de passe
    if (passwordData.newPassword.length < 8) {
      throw new Error('Password too weak');
    }

    try {
      await this.apiService.postAuthenticated('/users/change-password', passwordData, token);
    } catch (error) {
      if (error instanceof Error) {
        if (error.message.includes('Passwords do not match')) {
          throw new Error('Passwords do not match');
        }
        if (error.message.includes('Password too weak')) {
          throw new Error('Password too weak');
        }
      }
      throw error;
    }
  }
}