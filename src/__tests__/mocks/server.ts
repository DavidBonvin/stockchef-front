import { setupServer } from 'msw/node';
import { handlers } from './handlers';

// Setup requests interception usando MSW para los tests
export const server = setupServer(...handlers);