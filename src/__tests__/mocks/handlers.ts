import { http, HttpResponse } from 'msw';
import { LoginResponse, RegisterResponse, User } from '../../types/auth.types';

// Données mock basées sur le backend StockChef
const mockUsers: User[] = [
  {
    id: 'admin-uuid-1234',
    email: 'admin@stockchef.com',
    firstName: 'Admin',
    lastName: 'User',
    role: 'ROLE_ADMIN',
    originalRole: 'ROLE_ADMIN',
    active: true,
    createdAt: '2025-11-19T19:54:04.123456',
    updatedAt: null,
    createdBy: 'system'
  },
  {
    id: 'employee-uuid-5678',
    email: 'employee@stockchef.com',
    firstName: 'Employee',
    lastName: 'User',
    role: 'ROLE_EMPLOYEE',
    originalRole: 'ROLE_EMPLOYEE',
    active: true,
    createdAt: '2025-11-19T19:54:04.123456',
    updatedAt: null,
    createdBy: 'system'
  }
];

// URL de base de l'API
const API_BASE_URL = 'http://localhost:8090/api';

export const handlers = [
  // POST /api/auth/login
  http.post(`${API_BASE_URL}/auth/login`, async ({ request }) => {
    const body = await request.json() as { email: string; password: string };
    
    // Simular credenciales válidas
    const validCredentials = [
      { email: 'admin@stockchef.com', password: 'admin123' },
      { email: 'employee@stockchef.com', password: 'employee123' },
    ];
    
    const isValid = validCredentials.some(
      cred => cred.email === body.email && cred.password === body.password
    );
    
    if (isValid) {
      const user = mockUsers.find(u => u.email === body.email);
      const loginResponse: LoginResponse = {
        token: 'mock-jwt-token-12345',
        user: user!
      };
      return HttpResponse.json(loginResponse, { status: 200 });
    }
    
    return HttpResponse.json(
      { error: 'Invalid credentials' }, 
      { status: 401 }
    );
  }),

  // POST /api/users/register
  http.post(`${API_BASE_URL}/users/register`, async ({ request }) => {
    const body = await request.json() as {
      firstName?: string;
      lastName?: string;
      email?: string;
      password?: string;
    };
    
    // Valider les champs requis
    if (!body.firstName || !body.lastName || !body.email || !body.password) {
      return HttpResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }
    
    // Valider le format de l'email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(body.email)) {
      return HttpResponse.json(
        { error: 'Invalid email format' },
        { status: 400 }
      );
    }
    
    // Valider la force du mot de passe
    if (body.password.length < 8) {
      return HttpResponse.json(
        { error: 'Password too weak' },
        { status: 400 }
      );
    }
    
    // Vérifier si l'email existe déjà
    const existingUser = mockUsers.find(user => user.email === body.email);
    if (existingUser) {
      return HttpResponse.json(
        { error: 'Email already exists' },
        { status: 400 }
      );
    }
    
    // Créer un nouvel utilisateur
    const newUser: RegisterResponse = {
      id: `new-user-${Date.now()}`,
      email: body.email,
      firstName: body.firstName,
      lastName: body.lastName,
      role: 'ROLE_EMPLOYEE',
      originalRole: 'ROLE_EMPLOYEE',
      active: true,
      createdAt: new Date().toISOString(),
      updatedAt: null,
      createdBy: 'system'
    };
    
    mockUsers.push(newUser);
    
    return HttpResponse.json(newUser, { status: 201 });
  }),

  // GET /api/users/me
  http.get(`${API_BASE_URL}/users/me`, ({ request }) => {
    const authHeader = request.headers.get('Authorization');
    
    if (!authHeader) {
      return HttpResponse.json(
        { error: 'Token required' },
        { status: 401 }
      );
    }
    
    if (!authHeader.startsWith('Bearer ')) {
      return HttpResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const token = authHeader.replace('Bearer ', '');
    
    if (token === '' || token === 'invalid-token') {
      return HttpResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }
    
    // Token valide, retourner l'utilisateur admin
    const user = mockUsers[0];
    return HttpResponse.json(user, { status: 200 });
  }),

  // GET /api/users
  http.get(`${API_BASE_URL}/users`, ({ request }) => {
    const authHeader = request.headers.get('Authorization');
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return HttpResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const token = authHeader.replace('Bearer ', '');
    
    // Seuls les admins peuvent lister les utilisateurs
    if (token === 'employee-token') {
      return HttpResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      );
    }

    const url = new URL(request.url);
    const roleFilter = url.searchParams.get('role');
    const activeFilter = url.searchParams.get('active');
    const page = parseInt(url.searchParams.get('page') || '1');
    const limit = parseInt(url.searchParams.get('limit') || '10');

    let filteredUsers = [...mockUsers];

    if (roleFilter) {
      filteredUsers = filteredUsers.filter(user => user.role === roleFilter);
    }

    if (activeFilter !== null) {
      const isActive = activeFilter === 'true';
      filteredUsers = filteredUsers.filter(user => user.active === isActive);
    }

    // Simular paginación
    const startIndex = (page - 1) * limit;
    const paginatedUsers = filteredUsers.slice(startIndex, startIndex + limit);

    return HttpResponse.json(paginatedUsers, { status: 200 });
  }),

  // GET /api/users/{id}
  http.get(`${API_BASE_URL}/users/:id`, ({ request, params }) => {
    const authHeader = request.headers.get('Authorization');
    const userId = params.id as string;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return HttpResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const token = authHeader.replace('Bearer ', '');
    
    // Les utilisateurs peuvent voir leur propre profil, les admins peuvent voir n'importe lequel
    if (token === 'employee-token' && userId !== 'employee-uuid-5678') {
      return HttpResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      );
    }

    const user = mockUsers.find(u => u.id === userId);
    if (!user) {
      return HttpResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    return HttpResponse.json(user, { status: 200 });
  }),

  // PUT /api/users/me
  http.put(`${API_BASE_URL}/users/me`, async ({ request }) => {
    const authHeader = request.headers.get('Authorization');
    const body = await request.json() as {
      firstName?: string;
      lastName?: string;
      email?: string;
    };
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return HttpResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }
    
    return HttpResponse.json({
      ...mockUsers[0],
      ...body,
      updatedAt: new Date().toISOString()
    }, { status: 200 });
  }),

  // PUT /api/users/{id}
  http.put(`${API_BASE_URL}/users/:id`, async ({ request, params }) => {
    const authHeader = request.headers.get('Authorization');
    const userId = params.id as string;
    const body = await request.json() as {
      firstName?: string;
      lastName?: string;
      email?: string;
    };
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return HttpResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const token = authHeader.replace('Bearer ', '');
    
    // Seul l'utilisateur lui-même ou l'admin peut mettre à jour
    if (token === 'employee-token' && userId !== 'employee-uuid-5678') {
      return HttpResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      );
    }

    // Valider l'email s'il est fourni
    if (body.email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(body.email)) {
        return HttpResponse.json(
          { error: 'Invalid email format' },
          { status: 400 }
        );
      }

      // Vérifier si l'email existe déjà
      const existingUser = mockUsers.find(user => user.email === body.email && user.id !== userId);
      if (existingUser) {
        return HttpResponse.json(
          { error: 'Email already exists' },
          { status: 400 }
        );
      }
    }

    const userIndex = mockUsers.findIndex(u => u.id === userId);
    if (userIndex === -1) {
      return HttpResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Actualizar usuario
    mockUsers[userIndex] = {
      ...mockUsers[userIndex],
      ...body,
      updatedAt: new Date().toISOString()
    };

    return HttpResponse.json(mockUsers[userIndex], { status: 200 });
  }),

  // PUT /api/users/{id}/password
  http.put(`${API_BASE_URL}/users/:id/password`, async ({ request, params }) => {
    const authHeader = request.headers.get('Authorization');
    const userId = params.id as string;
    const body = await request.json() as {
      currentPassword: string;
      newPassword: string;
      confirmPassword: string;
    };
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return HttpResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const token = authHeader.replace('Bearer ', '');
    
    // Seul l'utilisateur lui-même ou l'admin peut changer le mot de passe
    if (token === 'employee-token' && userId !== 'employee-uuid-5678') {
      return HttpResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      );
    }

    // Valider que les mots de passe correspondent
    if (body.newPassword !== body.confirmPassword) {
      return HttpResponse.json(
        { error: 'Passwords do not match' },
        { status: 400 }
      );
    }

    // Valider la force du mot de passe
    if (body.newPassword.length < 8) {
      return HttpResponse.json(
        { error: 'Password too weak' },
        { status: 400 }
      );
    }

    // Simular validación de contraseña actual
    if (body.currentPassword === 'wrongPassword') {
      return HttpResponse.json(
        { error: 'Invalid current password' },
        { status: 400 }
      );
    }

    return HttpResponse.json(
      { message: 'Password changed successfully' },
      { status: 200 }
    );
  }),

  // POST /api/users/{id}/reset-password
  http.post(`${API_BASE_URL}/users/:id/reset-password`, async ({ request }) => {
    const authHeader = request.headers.get('Authorization');
    const body = await request.json() as {
      newPassword: string;
      confirmPassword: string;
    };
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return HttpResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const token = authHeader.replace('Bearer ', '');
    
    // Seuls les admins peuvent réinitialiser les mots de passe
    if (token === 'employee-token') {
      return HttpResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      );
    }

    // Valider que les mots de passe correspondent
    if (body.newPassword !== body.confirmPassword) {
      return HttpResponse.json(
        { error: 'Passwords do not match' },
        { status: 400 }
      );
    }

    // Valider la force du mot de passe
    if (body.newPassword.length < 8) {
      return HttpResponse.json(
        { error: 'Password too weak' },
        { status: 400 }
      );
    }

    return HttpResponse.json(
      { message: 'Password reset successfully' },
      { status: 200 }
    );
  }),

  // POST /api/users/change-password
  http.post(`${API_BASE_URL}/users/change-password`, async ({ request }) => {
    const authHeader = request.headers.get('Authorization');
    const body = await request.json() as {
      currentPassword: string;
      newPassword: string;
      confirmPassword: string;
    };
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return HttpResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Valider que les mots de passe correspondent
    if (body.newPassword !== body.confirmPassword) {
      return HttpResponse.json(
        { error: 'Passwords do not match' },
        { status: 400 }
      );
    }

    // Valider la force du mot de passe
    if (body.newPassword.length < 8) {
      return HttpResponse.json(
        { error: 'Password too weak' },
        { status: 400 }
      );
    }

    return HttpResponse.json(
      { message: 'Password changed successfully' },
      { status: 200 }
    );
  }),

  // Gestionnaires d'erreurs pour les tests
  http.get(`${API_BASE_URL}/non-existent-endpoint`, () => {
    return HttpResponse.json(
      { error: 'Endpoint not found' },
      { status: 404 }
    );
  }),

  http.get(`${API_BASE_URL}/non-existent`, () => {
    return HttpResponse.json(
      { error: 'Not found' },
      { status: 404 }
    );
  }),

  http.get(`${API_BASE_URL}/network-error`, () => {
    // MSW network error simulation
    return HttpResponse.error();
  }),

  // POST /api/users (create user by admin)
  http.post(`${API_BASE_URL}/users`, ({ request }) => {
    const authHeader = request.headers.get('Authorization');
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return HttpResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }
    
    return HttpResponse.json({
      id: 'new-user-created',
      message: 'User created successfully'
    }, { status: 201 });
  }),

  // PUT /api/users/me
  http.put(`${API_BASE_URL}/users/me`, ({ request }) => {
    const authHeader = request.headers.get('Authorization');
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return HttpResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }
    
    return HttpResponse.json({
      ...mockUsers[0],
      firstName: 'Updated',
      lastName: 'Name',
      updatedAt: new Date().toISOString()
    }, { status: 200 });
  }),

  // POST /api/auth/refresh
  http.post(`${API_BASE_URL}/auth/refresh`, async ({ request }) => {
    const body = await request.json() as { refreshToken: string };
    
    const validRefreshTokens = ['valid-refresh-token'];
    const expiredTokens = ['expired-refresh-token'];
    
    if (expiredTokens.includes(body.refreshToken)) {
      return HttpResponse.json(
        { error: 'Token expired' },
        { status: 401 }
      );
    }
    
    if (validRefreshTokens.includes(body.refreshToken)) {
      return HttpResponse.json({
        token: 'new-jwt-token-67890',
        user: mockUsers[0]
      }, { status: 200 });
    }
    
    return HttpResponse.json(
      { error: 'Invalid refresh token' },
      { status: 401 }
    );
  }),

  // POST /api/auth/logout
  http.post(`${API_BASE_URL}/auth/logout`, () => {
    // Logout siempre es exitoso, incluso con token inválido
    return HttpResponse.json(
      { message: 'Logged out successfully' },
      { status: 200 }
    );
  }),

  // POST /api/users/forgot-password
  http.post(`${API_BASE_URL}/users/forgot-password`, async ({ request }) => {
    const body = await request.json() as { email: string };
    
    // Valider le format de l'email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(body.email)) {
      return HttpResponse.json(
        { error: 'Invalid email format' },
        { status: 400 }
      );
    }
    
    // Por seguridad, siempre responder positivamente
    return HttpResponse.json({
      message: 'Reset email sent to your address'
    }, { status: 200 });
  }),

  // GET /api/health
  http.get(`${API_BASE_URL}/health`, () => {
    return HttpResponse.json({
      service: 'stockchef-back',
      message: 'StockChef Backend está funcionando correctamente',
      version: '0.0.1-SNAPSHOT',
      status: 'UP',
      timestamp: new Date().toISOString()
    }, { status: 200 });
  }),
];