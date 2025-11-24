/**
 * Simplified Health Tests for Initial Testing
 * Basic tests to verify the test infrastructure works
 */

import { describe, it, expect } from 'vitest';
import { apiClient } from '../utils/api-client';
import { ENDPOINTS, HTTP_STATUS } from '../config/test-config';

describe('Health Endpoints - Basic Tests', () => {
  describe('GET /health', () => {
    it('should return health status', async () => {
      const response = await apiClient.get(ENDPOINTS.HEALTH.STATUS);
      
      expect(response.status).toBe(HTTP_STATUS.OK);
      expect(response.data).toHaveProperty('status');
      expect(response.data.status).toBe('UP');
      expect(response.data).toHaveProperty('timestamp');
      expect(response.data).toHaveProperty('version');
    });
  });

  describe('GET /health/info', () => {
    it('should return application information', async () => {
      const response = await apiClient.get(ENDPOINTS.HEALTH.INFO);
      
      expect(response.status).toBe(HTTP_STATUS.OK);
      // Respuesta real de Railway backend
      expect(response.data).toHaveProperty('application');
      expect(response.data).toHaveProperty('version');
      expect(response.data).toHaveProperty('timestamp');
      expect(response.data.application).toBe('StockChef Backend');
    });
  });

  describe('GET /health/ping', () => {
    it('should respond with pong', async () => {
      const response = await apiClient.get(ENDPOINTS.HEALTH.PING);
      
      expect(response.status).toBe(HTTP_STATUS.OK);
      // Respuesta real: string simple "pong - StockChef Backend"
      expect(typeof response.data).toBe('string');
      expect(response.data).toContain('pong');
      expect(response.data).toContain('StockChef Backend');
    });
  });
});