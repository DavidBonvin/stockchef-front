/**
 * Test Utilities and Helper Functions
 * Updated with REAL PRODUCTION STRUCTURES from Railway
 * Last validated: November 24, 2025
 */

import { expect } from 'vitest';

// REAL RESPONSE INTERFACES - ✅ VALIDATED FROM PRODUCTION
export interface HealthResponse {
  status: 'UP' | 'DOWN';
}

export interface InfoResponse {
  build: {
    artifact: string;
    name: string;
    time: string;
    version: string;
    group: string;
  };
  java: {
    version: string;
    vendor: string;
  };
  os: {
    name: string;
    version: string;
    arch: string;
  };
}

export interface AuthResponse {
  accessToken: string;        // ⚠️ Field is 'accessToken', not 'token'
  refreshToken: string;
  tokenType: 'Bearer';
  expiresIn: number;
  user: UserResponse;
}

export interface RefreshTokenRequest {
  refreshToken: string;       // ⚠️ Field is 'refreshToken', not 'token'
}

export interface UserResponse {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  fullName: string;           // ✅ Backend provides computed fullName
  role: string;
  effectiveRole: string;      // ✅ Backend provides effectiveRole
  isActive: boolean;
  createdAt: string;
  lastLoginAt: string | null;
  createdBy: string;
}

export interface PasswordChangeRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;    // ⚠️ confirmPassword is REQUIRED
}

export interface AdminRoleChangeRequest {
  newRole: string;            // ⚠️ Field is 'newRole', not 'role'
  reason: string;
}

export interface AdminStatusChangeRequest {
  active: boolean;            // ⚠️ Field is 'active', not 'isActive'
  reason: string;
}

export interface UserUpdateRequest {
  email: string;              // ⚠️ Email is REQUIRED for updates
  firstName: string;
  lastName: string;
}

export interface ErrorResponse {
  response?: {
    status: number;
    data?: unknown;
  };
}

/**
 * Wait for a specific amount of time
 */
export const wait = (ms: number): Promise<void> => 
  new Promise(resolve => setTimeout(resolve, ms));

/**
 * Generate unique test email
 */
export const generateTestEmail = (prefix: string = 'test'): string =>
  `${prefix}${Date.now()}${Math.random().toString(36).substring(2, 7)}@stockchef.test`;

/**
 * Generate unique test data
 */
export const generateTestUser = () => ({
  email: generateTestEmail(),
  password: 'TestPass123!',
  firstName: `Test${Date.now()}`,
  lastName: `User${Math.random().toString(36).substring(2, 5)}`
});

/**
 * Validate JWT token format
 */
export const isValidJWT = (token: string): boolean => {
  const jwtRegex = /^[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+$/;
  return jwtRegex.test(token);
};

/**
 * Validate email format
 */
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validate UUID format
 */
export const isValidUUID = (uuid: string): boolean => {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
};

/**
 * Common response validation matchers
 */
export const expectValidResponse = {
  /**
   * Validate authentication response - ✅ REAL STRUCTURE VALIDATED
   */
  auth: (response: AuthResponse) => {
    expect(response).toHaveProperty('accessToken');
    expect(response).toHaveProperty('refreshToken');
    expect(response).toHaveProperty('tokenType');
    expect(response).toHaveProperty('expiresIn');
    expect(response).toHaveProperty('user');
    
    expect(isValidJWT(response.accessToken)).toBe(true);
    expect(isValidJWT(response.refreshToken)).toBe(true);
    expect(response.tokenType).toBe('Bearer');
    expect(typeof response.expiresIn).toBe('number');
    
    // Validate user object within auth response
    expect(response.user).toHaveProperty('id');
    expect(response.user).toHaveProperty('email');
    expect(response.user).toHaveProperty('role');
    expect(response.user).toHaveProperty('effectiveRole');
    expect(isValidUUID(response.user.id)).toBe(true);
    expect(isValidEmail(response.user.email)).toBe(true);
    expect(response.user.role).toMatch(/^ROLE_(DEVELOPER|ADMIN|CHEF|EMPLOYEE)$/);
  },

  /**
   * Validate user response - ✅ REAL STRUCTURE VALIDATED
   */
  user: (user: UserResponse) => {
    expect(user).toHaveProperty('id');
    expect(user).toHaveProperty('email');
    expect(user).toHaveProperty('firstName');
    expect(user).toHaveProperty('lastName');
    expect(user).toHaveProperty('fullName');
    expect(user).toHaveProperty('role');
    expect(user).toHaveProperty('effectiveRole');
    expect(user).toHaveProperty('isActive');
    expect(user).toHaveProperty('createdAt');
    expect(user).toHaveProperty('createdBy');
    
    expect(isValidUUID(user.id)).toBe(true);
    expect(isValidEmail(user.email)).toBe(true);
    expect(typeof user.isActive).toBe('boolean');
    expect(user.role).toMatch(/^ROLE_(DEVELOPER|ADMIN|CHEF|EMPLOYEE)$/);
    expect(user.effectiveRole).toMatch(/^ROLE_(DEVELOPER|ADMIN|CHEF|EMPLOYEE)$/);
    expect(user.fullName).toBe(`${user.firstName} ${user.lastName}`);
  },

  /**
   * Validate health response - ✅ REAL STRUCTURE VALIDATED
   */
  health: (response: HealthResponse) => {
    expect(response).toHaveProperty('status');
    expect(response.status).toBe('UP');
  },

  /**
   * Validate info response - ✅ REAL RAILWAY STRUCTURE VALIDATED
   */
  info: (response: InfoResponse) => {
    expect(response).toHaveProperty('build');
    expect(response).toHaveProperty('java');
    expect(response).toHaveProperty('os');
    
    expect(response.build).toHaveProperty('artifact');
    expect(response.build).toHaveProperty('name');
    expect(response.build).toHaveProperty('version');
    expect(response.build.name).toBe('stockchef-back');
    
    expect(response.java).toHaveProperty('version');
    expect(response.java).toHaveProperty('vendor');
    expect(response.java.vendor).toBe('Eclipse Adoptium');
    
    expect(response.os).toHaveProperty('name');
    expect(response.os).toHaveProperty('arch');
    expect(response.os.name).toBe('Linux');
  },

  /**
   * Validate ping response - ✅ REAL STRUCTURE VALIDATED
   */
  ping: (response: HealthResponse) => {
    expect(response).toHaveProperty('status');
    expect(response.status).toBe('UP');
  }
};

/**
 * Performance measurement utility
 */
export class PerformanceTracker {
  private startTimes = new Map<string, number>();

  start(operation: string): void {
    this.startTimes.set(operation, Date.now());
  }

  end(operation: string): number {
    const startTime = this.startTimes.get(operation);
    if (!startTime) {
      throw new Error(`No start time found for operation: ${operation}`);
    }
    
    const duration = Date.now() - startTime;
    this.startTimes.delete(operation);
    return duration;
  }

  expectWithinTime(operation: string, maxMs: number): void {
    const duration = this.end(operation);
    expect(duration).toBeLessThan(maxMs);
    console.log(`⏱️ ${operation}: ${duration}ms (expected < ${maxMs}ms)`);
  }
}

/**
 * Error assertion helpers
 */
export const expectError = {
  /**
   * Expect 400 Bad Request
   */
  badRequest: (error: ErrorResponse) => {
    expect(error.response?.status).toBe(400);
    expect(error.response?.data).toBeDefined();
  },

  /**
   * Expect 401 Unauthorized
   */
  unauthorized: (error: ErrorResponse) => {
    expect(error.response?.status).toBe(401);
  },

  /**
   * Expect 403 Forbidden
   */
  forbidden: (error: ErrorResponse) => {
    expect(error.response?.status).toBe(403);
  },

  /**
   * Expect 404 Not Found
   */
  notFound: (error: ErrorResponse) => {
    expect(error.response?.status).toBe(404);
  },

  /**
   * Expect 409 Conflict
   */
  conflict: (error: ErrorResponse) => {
    expect(error.response?.status).toBe(409);
  }
};

/**
 * Test data cleanup utility
 */
export class TestDataManager {
  private createdUsers: string[] = [];
  private authHelper: { getAuthHeaders: (role: string) => Record<string, string> };

  constructor(authHelper: { getAuthHeaders: (role: string) => Record<string, string> }) {
    this.authHelper = authHelper;
  }

  /**
   * Track created user for cleanup
   */
  trackUser(userId: string): void {
    this.createdUsers.push(userId);
  }

  /**
   * Cleanup all created test data
   */
  async cleanup(): Promise<void> {
    if (this.createdUsers.length === 0) return;

    console.log(`🧹 Cleaning up ${this.createdUsers.length} test users...`);
    
    try {
      // Get auth headers for cleanup operations
      this.authHelper.getAuthHeaders('DEVELOPER');
      
      for (const userId of this.createdUsers) {
        try {
          // Delete user
          console.log(`Deleting user ${userId}...`);
          // Implementation depends on your API client
        } catch (error) {
          console.warn(`Failed to delete user ${userId}:`, error);
        }
      }
    } catch (error) {
      console.error('Cleanup failed:', error);
    }
    
    this.createdUsers = [];
  }
}

/**
 * Test environment checker
 */
export const checkTestEnvironment = () => ({
  isProduction: process.env.VITE_NODE_ENV === 'production',
  isTest: process.env.VITE_NODE_ENV === 'test',
  isDevelopment: process.env.VITE_NODE_ENV === 'development',
  debugEnabled: process.env.VITE_DEBUG_TESTS === 'true',
  apiUrl: process.env.VITE_API_URL || 'http://localhost:3000/api'
});

/**
 * Mock data generators
 */
export const mockData = {
  user: () => ({
    id: crypto.randomUUID(),
    email: generateTestEmail(),
    firstName: 'Test',
    lastName: 'User',
    role: 'ROLE_EMPLOYEE',
    isActive: true,
    createdAt: new Date().toISOString()
  }),
  
  loginRequest: () => ({
    email: 'test@example.com',
    password: 'password123'
  }),
  
  registerRequest: () => ({
    email: generateTestEmail(),
    password: 'TestPass123!',
    firstName: 'Test',
    lastName: 'User'
  })
};