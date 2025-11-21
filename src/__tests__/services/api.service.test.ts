import { describe, it, expect, beforeEach } from 'vitest';
import { ApiService } from '../../services/api.service';
import { environment } from '../../utils/environment';
import type { LoginResponse, User } from '../../types/auth.types';

describe('ApiService', () => {
  let apiService: ApiService;

  beforeEach(() => {
    // ROUGE: Créer une instance du service qui n'existe pas encore
    apiService = new ApiService();
  });

  describe('constructor', () => {
    it('should create an instance with base URL from environment', () => {
      // RED: Test que falla - el servicio aún no existe
      expect(apiService).toBeDefined();
      expect(apiService.baseUrl).toBe(environment.apiUrl);
    });
  });

  describe('GET requests', () => {
    it('should make GET request without authentication', async () => {
      // RED: Test que falla - método get no existe
      const result = await apiService.get<{ status: string }>('/health');
      
      expect(result).toBeDefined();
      expect(result.status).toBe('UP');
    });

    it('should make GET request with authentication token', async () => {
      // RED: Test que falla - método getAuthenticated no existe
      const token = 'mock-jwt-token';
      const result = await apiService.getAuthenticated<User>('/users/me', token);
      
      expect(result).toBeDefined();
      expect(result.email).toBeDefined();
    });

    it('should handle GET request errors', async () => {
      // RED: Test que falla - manejo de errores no implementado
      await expect(
        apiService.get('/non-existent-endpoint')
      ).rejects.toThrow();
    });
  });

  describe('POST requests', () => {
    it('should make POST request with data', async () => {
      // RED: Test que falla - método post no existe
      const loginData = { email: 'admin@stockchef.com', password: 'admin123' };
      const result = await apiService.post<LoginResponse>('/auth/login', loginData);
      
      expect(result).toBeDefined();
      expect(result.token).toBeDefined();
      expect(result.user).toBeDefined();
    });

    it('should make authenticated POST request', async () => {
      // RED: Test que falla - método postAuthenticated no existe
      const token = 'mock-jwt-token';
      const userData = { firstName: 'New', lastName: 'User' };
      
      const result = await apiService.postAuthenticated('/users', userData, token);
      
      expect(result).toBeDefined();
    });

    it('should handle POST request validation errors', async () => {
      // RED: Test que falla - manejo de errores de validación
      const invalidData = { email: 'invalid-email' };
      
      await expect(
        apiService.post('/auth/login', invalidData)
      ).rejects.toThrow();
    });
  });

  describe('PUT requests', () => {
    it('should make authenticated PUT request', async () => {
      // RED: Test que falla - método putAuthenticated no existe
      const token = 'mock-jwt-token';
      const updateData = { firstName: 'Updated', lastName: 'Name' };
      
      const result = await apiService.putAuthenticated('/users/me', updateData, token);
      
      expect(result).toBeDefined();
    });
  });

  describe('Error handling', () => {
    it('should throw error for 401 Unauthorized', async () => {
      // RED: Test que falla - manejo específico de 401
      await expect(
        apiService.getAuthenticated('/users/me', 'invalid-token')
      ).rejects.toThrow('Unauthorized');
    });

    it('should throw error for 404 Not Found', async () => {
      // RED: Test que falla - manejo específico de 404
      await expect(
        apiService.get('/non-existent')
      ).rejects.toThrow('Not found');
    });

    it('should throw error for network failures', async () => {
      // RED: Test que falla - manejo de errores de red
      // MSW simulará error de red para esta URL
      await expect(
        apiService.get('/network-error')
      ).rejects.toThrow('Network error');
    });
  });
});