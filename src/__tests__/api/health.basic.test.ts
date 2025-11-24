/**
 * Simplified Health Tests for Railway Backend
 * Basic tests using fetch directly (no dependencies)
 */

import { describe, it, expect } from 'vitest';
import { ENDPOINTS, HTTP_STATUS } from '../config/test-config';

// Base URL para Railway backend
const BASE_URL = 'https://stockchef-back-production.up.railway.app/api';

describe('Health Endpoints - Basic Tests', () => {
  describe('GET /health', () => {
    it('should return health status', async () => {
      const response = await fetch(`${BASE_URL}${ENDPOINTS.HEALTH.STATUS}`);
      const data = await response.json();
      
      expect(response.status).toBe(HTTP_STATUS.OK);
      expect(data).toHaveProperty('status');
      expect(data.status).toBe('UP');
    });
  });

  describe('GET /health/info', () => {
    it('should return application information', async () => {
      const response = await fetch(`${BASE_URL}${ENDPOINTS.HEALTH.INFO}`);
      const data = await response.json();
      
      expect(response.status).toBe(HTTP_STATUS.OK);
      // Respuesta real de Railway backend - estructura validada
      expect(data).toHaveProperty('build');
      expect(data.build).toHaveProperty('artifact');
      expect(data.build).toHaveProperty('name');
      expect(data.build.name).toBe('stockchef-back');
      expect(data).toHaveProperty('java');
      expect(data.java).toHaveProperty('vendor');
      expect(data.java.vendor).toBe('Eclipse Adoptium');
      expect(data).toHaveProperty('os');
      expect(data.os).toHaveProperty('name');
      expect(data.os.name).toBe('Linux');
    });
  });

  describe('GET /health/ping', () => {
    it('should respond with pong', async () => {
      const response = await fetch(`${BASE_URL}${ENDPOINTS.HEALTH.PING}`);
      const text = await response.text();
      
      expect(response.status).toBe(HTTP_STATUS.OK);
      // Respuesta real: string "pong - StockChef Backend"
      expect(typeof text).toBe('string');
      expect(text).toContain('pong');
      expect(text).toContain('StockChef Backend');
    });
  });
});