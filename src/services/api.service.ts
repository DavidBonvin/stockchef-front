import { environment } from '../utils/environment';

export class ApiService {
  public readonly baseUrl: string;

  constructor() {
    this.baseUrl = environment.apiUrl;
  }

  /**
   * Realiza una petición GET sin autenticación
   */
  async get<T = unknown>(endpoint: string): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    
    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      return this.handleResponse<T>(response);
    } catch (error) {
      if (error instanceof TypeError && error.message === 'Failed to fetch') {
        throw new Error('Network error');
      }
      throw error;
    }
  }

  /**
   * Realiza una petición GET autenticada
   */
  async getAuthenticated<T = unknown>(endpoint: string, token: string): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });

    return this.handleResponse<T>(response);
  }

  /**
   * Realiza una petición POST
   */
  async post<T = unknown>(endpoint: string, data: unknown): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    return this.handleResponse<T>(response);
  }

  /**
   * Realiza una petición POST autenticada
   */
  async postAuthenticated<T = unknown>(
    endpoint: string, 
    data: unknown, 
    token: string
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });

    return this.handleResponse<T>(response);
  }

  /**
   * Realiza una petición PUT autenticada
   */
  async putAuthenticated<T = unknown>(
    endpoint: string, 
    data: unknown, 
    token: string
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    
    const response = await fetch(url, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });

    return this.handleResponse<T>(response);
  }

  /**
   * Maneja la respuesta de las peticiones HTTP
   */
  private async handleResponse<T>(response: Response): Promise<T> {
    if (!response.ok) {
      const errorText = await response.text();
      
      switch (response.status) {
        case 401:
          throw new Error('Unauthorized');
        case 404:
          throw new Error('Not found');
        case 400:
          throw new Error(`Bad request: ${errorText}`);
        case 500:
          throw new Error('Internal server error');
        default:
          throw new Error(`Network error: ${response.status} ${response.statusText}`);
      }
    }

    try {
      const jsonResponse = await response.json();
      return jsonResponse as T;
    } catch {
      throw new Error('Invalid JSON response');
    }
  }
}