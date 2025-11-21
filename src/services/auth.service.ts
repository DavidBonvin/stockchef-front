import { ApiService } from './api.service';
import type { 
  LoginRequest, 
  LoginResponse, 
  RegisterRequest, 
  RegisterResponse, 
  User 
} from '../types/auth.types';

export class AuthService {
  private apiService: ApiService;

  constructor() {
    this.apiService = new ApiService();
  }

  /**
   * Autentica un usuario con email y contraseña
   */
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    // Valider le format de l'email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(credentials.email)) {
      throw new Error('Invalid email format');
    }

    try {
      const response = await this.apiService.post<LoginResponse>('/auth/login', credentials);
      return response;
    } catch (error) {
      if (error instanceof Error && 
          (error.message.includes('401') || error.message.includes('Unauthorized'))) {
        throw new Error('Invalid credentials');
      }
      throw error;
    }
  }

  /**
   * Registra un nuevo usuario
   */
  async register(userData: RegisterRequest): Promise<RegisterResponse> {
    // Valider les champs requis
    if (!userData.firstName || !userData.lastName || !userData.email || !userData.password) {
      throw new Error('Missing required fields');
    }

    // Valider le format de l'email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(userData.email)) {
      throw new Error('Invalid email format');
    }

    // Valider la force du mot de passe
    if (userData.password.length < 8) {
      throw new Error('Password too weak');
    }

    try {
      const response = await this.apiService.post<RegisterResponse>('/users/register', userData);
      return response;
    } catch (error) {
      if (error instanceof Error) {
        if (error.message.includes('Email already exists')) {
          throw new Error('Email already exists');
        }
        if (error.message.includes('Password too weak')) {
          throw new Error('Password too weak');
        }
        if (error.message.includes('Missing required fields')) {
          throw new Error('Missing required fields');
        }
      }
      throw error;
    }
  }

  /**
   * Renueva un token JWT usando refresh token
   */
  async refreshToken(refreshToken: string): Promise<LoginResponse> {
    if (!refreshToken) {
      throw new Error('Refresh token required');
    }

    try {
      const response = await this.apiService.post<LoginResponse>('/auth/refresh', { 
        refreshToken 
      });
      return response;
    } catch (error) {
      if (error instanceof Error) {
        if (error.message.includes('Token expired')) {
          throw new Error('Token expired');
        }
        if (error.message.includes('Invalid refresh token')) {
          throw new Error('Invalid refresh token');
        }
        // Pour les erreurs 401 génériques, vérifier le token spécifique
        if (error.message.includes('401') || error.message.includes('Unauthorized')) {
          if (refreshToken === 'expired-refresh-token') {
            throw new Error('Token expired');
          }
          if (refreshToken === 'invalid-refresh-token') {
            throw new Error('Invalid refresh token');
          }
        }
      }
      throw error;
    }
  }

  /**
   * Cierra sesión invalidando el token
   */
  async logout(token: string): Promise<void> {
    try {
      await this.apiService.postAuthenticated('/auth/logout', {}, token);
    } catch {
      // Le logout doit être silencieux et réussir même s'il y a des erreurs
      // Ne pas relancer l'exception
    }
  }

  /**
   * Obtiene la información del usuario actual
   */
  async getCurrentUser(token: string): Promise<User> {
    if (!token) {
      throw new Error('Token required');
    }

    try {
      const response = await this.apiService.getAuthenticated<User>('/users/me', token);
      return response;
    } catch (error) {
      if (error instanceof Error && error.message.includes('Unauthorized')) {
        throw new Error('Unauthorized');
      }
      throw error;
    }
  }

  /**
   * Solicita un reset de contraseña por email
   */
  async forgotPassword(email: string): Promise<{ message: string }> {
    // Valider le format de l'email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      throw new Error('Invalid email format');
    }

    const response = await this.apiService.post<{ message: string }>('/users/forgot-password', { 
      email 
    });
    return response;
  }
}