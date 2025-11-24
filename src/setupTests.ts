// jest-dom adds custom jest matchers for asserting on DOM nodes.
// allows you to do things like:
// expect(element).toHaveTextContent(/react/i)
// learn more: https://github.com/testing-library/jest-dom
import '@testing-library/jest-dom';
import 'whatwg-fetch';
import { beforeAll, afterEach, afterAll, vi } from 'vitest';

// Configurer les variables d'environnement pour les tests
// Solo forzar URL de mocks si no hay variable de entorno específica
if (!process.env.VITE_API_URL || process.env.VITE_API_URL === '') {
  process.env.VITE_API_URL = 'http://localhost:3000/api';
}

// Solo configurar MSW si estamos usando mocks locales
const shouldUseMSW = process.env.VITE_API_URL === 'http://localhost:3000/api';

if (shouldUseMSW) {
  console.log('🎭 Configurando MSW para mocks locales');
  
  // Setup MSW para mockear API calls en los tests
  const setupMSW = async () => {
    const { server } = await import('./__tests__/mocks/handlers');

    // Configurer MSW avant tous les tests
    beforeAll(() => {
      server.listen({ onUnhandledRequest: 'warn' });
    });

    // Réinitialiser les handlers après chaque test
    afterEach(() => {
      server.resetHandlers();
    });

    // Nettoyer après tous les tests
    afterAll(() => {
      server.close();
    });
  };
  
  setupMSW();
} else {
  console.log('🌐 MSW deshabilitado - usando backend real:', process.env.VITE_API_URL);
}

// Mock matchmedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(), // deprecated
    removeListener: vi.fn(), // deprecated
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

// Mock IntersectionObserver
(global as any).IntersectionObserver = class {
  constructor() {}
  observe() {}
  disconnect() {}
  unobserve() {}
};

// Mock ResizeObserver
global.ResizeObserver = class ResizeObserver {
  constructor() {}
  
  observe() {
    return null;
  }
  
  disconnect() {
    return null;
  }
  
  unobserve() {
    return null;
  }
};
