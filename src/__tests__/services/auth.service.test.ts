import { describe, it, expect, beforeEach } from 'vitest';
import { AuthService } from '../../services/auth.service';
import type { LoginRequest, RegisterRequest } from '../../types/auth.types';

describe('AuthService', () => {
  let authService: AuthService;

  beforeEach(() => {
    // ROUGE: Créer une instance du service qui n'existe pas encore
    authService = new AuthService();
  });

  describe('constructor', () => {
    it('should create an instance', () => {
      // RED: Test que falla - el servicio aún no existe
      expect(authService).toBeDefined();
    });
  });

  describe('login', () => {
    it('should login with valid credentials', async () => {
      // RED: Test que falla - método login no existe
      const credentials: LoginRequest = {
        email: 'admin@stockchef.com',
        password: 'admin123'
      };

      const result = await authService.login(credentials);

      expect(result).toBeDefined();
      expect(result.token).toBeDefined();
      expect(result.user).toBeDefined();
      expect(result.user.email).toBe(credentials.email);
      expect(result.user.role).toBeDefined();
    });

    it('should reject invalid credentials', async () => {
      // RED: Test que falla - manejo de credenciales inválidas
      const invalidCredentials: LoginRequest = {
        email: 'invalid@stockchef.com',
        password: 'wrongpassword'
      };

      await expect(
        authService.login(invalidCredentials)
      ).rejects.toThrow('Invalid credentials');
    });

    it('should validate email format', async () => {
      // RED: Test que falla - validación de email
      const invalidEmail: LoginRequest = {
        email: 'invalid-email',
        password: 'password123'
      };

      await expect(
        authService.login(invalidEmail)
      ).rejects.toThrow();
    });
  });

  describe('register', () => {
    it('should register new user with valid data', async () => {
      // RED: Test que falla - método register no existe
      const userData: RegisterRequest = {
        firstName: 'New',
        lastName: 'User',
        email: 'newuser@stockchef.com',
        password: 'SecurePass123!'
      };

      const result = await authService.register(userData);

      expect(result).toBeDefined();
      expect(result.id).toBeDefined();
      expect(result.email).toBe(userData.email);
      expect(result.firstName).toBe(userData.firstName);
      expect(result.lastName).toBe(userData.lastName);
      expect(result.role).toBe('ROLE_EMPLOYEE');
      expect(result.active).toBe(true);
    });

    it('should reject registration with existing email', async () => {
      // RED: Test que falla - manejo de email duplicado
      const existingUser: RegisterRequest = {
        firstName: 'Existing',
        lastName: 'User',
        email: 'admin@stockchef.com', // Email que ya existe
        password: 'SecurePass123!'
      };

      await expect(
        authService.register(existingUser)
      ).rejects.toThrow('Email already exists');
    });

    it('should validate password strength', async () => {
      // RED: Test que falla - validación de contraseña débil
      const weakPassword: RegisterRequest = {
        firstName: 'Test',
        lastName: 'User',
        email: 'test@stockchef.com',
        password: '123' // Mot de passe très faible
      };

      await expect(
        authService.register(weakPassword)
      ).rejects.toThrow('Password too weak');
    });

    it('should validate required fields', async () => {
      // RED: Test que falla - validación de campos requeridos
      const incompleteData = {
        email: 'test@stockchef.com',
        password: 'SecurePass123!'
        // firstName y lastName faltantes
      } as RegisterRequest;

      await expect(
        authService.register(incompleteData)
      ).rejects.toThrow('Missing required fields');
    });
  });

  describe('refresh token', () => {
    it('should refresh valid token', async () => {
      // RED: Test que falla - método refreshToken no existe
      const refreshToken = 'valid-refresh-token';

      const result = await authService.refreshToken(refreshToken);

      expect(result).toBeDefined();
      expect(result.token).toBeDefined();
      expect(result.user).toBeDefined();
    });

    it('should reject invalid refresh token', async () => {
      // RED: Test que falla - manejo de refresh token inválido
      const invalidToken = 'invalid-refresh-token';

      await expect(
        authService.refreshToken(invalidToken)
      ).rejects.toThrow('Invalid refresh token');
    });

    it('should reject expired refresh token', async () => {
      // RED: Test que falla - manejo de token expirado
      const expiredToken = 'expired-refresh-token';

      await expect(
        authService.refreshToken(expiredToken)
      ).rejects.toThrow('Token expired');
    });
  });

  describe('logout', () => {
    it('should logout successfully with valid token', async () => {
      // RED: Test que falla - método logout no existe
      const token = 'valid-jwt-token';

      await expect(authService.logout(token)).resolves.not.toThrow();
    });

    it('should handle logout with invalid token gracefully', async () => {
      // RED: Test que falla - manejo de logout con token inválido
      const invalidToken = 'invalid-token';

      // Le logout devrait être réussi même si le token est invalide
      await expect(authService.logout(invalidToken)).resolves.not.toThrow();
    });
  });

  describe('getCurrentUser', () => {
    it('should get current user with valid token', async () => {
      // RED: Test que falla - método getCurrentUser no existe
      const token = 'valid-jwt-token';

      const result = await authService.getCurrentUser(token);

      expect(result).toBeDefined();
      expect(result.email).toBeDefined();
      expect(result.role).toBeDefined();
    });

    it('should reject request with invalid token', async () => {
      // RED: Test que falla - manejo de token inválido
      const invalidToken = 'invalid-token';

      await expect(
        authService.getCurrentUser(invalidToken)
      ).rejects.toThrow('Unauthorized');
    });

    it('should reject request without token', async () => {
      // RED: Test que falla - manejo sin token
      await expect(
        authService.getCurrentUser('')
      ).rejects.toThrow('Token required');
    });
  });

  describe('forgotPassword', () => {
    it('should send reset email for existing user', async () => {
      // RED: Test que falla - método forgotPassword no existe
      const email = 'admin@stockchef.com';

      const result = await authService.forgotPassword(email);

      expect(result).toBeDefined();
      expect(result.message).toContain('Reset email sent');
    });

    it('should handle non-existing email gracefully', async () => {
      // RED: Test que falla - manejo de email inexistente
      const nonExistingEmail = 'nonexistent@stockchef.com';

      // Par sécurité, ne devrait pas révéler si l'email existe ou non
      const result = await authService.forgotPassword(nonExistingEmail);
      expect(result.message).toContain('Reset email sent');
    });

    it('should validate email format for password reset', async () => {
      // RED: Test que falla - validación de email
      const invalidEmail = 'invalid-email';

      await expect(
        authService.forgotPassword(invalidEmail)
      ).rejects.toThrow('Invalid email format');
    });
  });
});