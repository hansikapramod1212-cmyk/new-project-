// API Configuration and Base Service
// API origin (backend host) - used for building absolute URLs for images/static files
export const API_ORIGIN = import.meta.env.VITE_API_ORIGIN || 'http://localhost:5000';
// Base API URL (origin + /api)
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || `${API_ORIGIN}/api`;

interface ApiResponse<T = any> {
  data?: T;
  error?: string;
  message?: string;
}

class ApiService {
  private baseURL: string;
  private token: string | null = null;

  constructor(baseURL: string = API_BASE_URL) {
    this.baseURL = baseURL;
    this.token = localStorage.getItem('auth_token');
  }

  // Set authentication token
  setToken(token: string) {
    if (token) {
      this.token = token;
      localStorage.setItem('auth_token', token);
    } else {
      this.token = null;
      localStorage.removeItem('auth_token');
    }
  }

  // Remove authentication token
  removeToken() {
    this.setToken('');
  }

  // Get authentication headers
  private getHeaders(): HeadersInit {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };

    // Always get fresh token from localStorage in case user logged in after service was created
    const token = this.token || localStorage.getItem('auth_token');
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    return headers;
  }

  // Generic request method
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    try {
      const url = `${this.baseURL}${endpoint}`;
      
      // Prepare headers - don't set Content-Type for FormData (browser will set it with boundary)
      const headers: HeadersInit = { ...this.getHeaders() };
      
      // If body is FormData, remove Content-Type header to let browser set it
      if (options.body instanceof FormData) {
        delete (headers as any)['Content-Type'];
      }
      
      const config: RequestInit = {
        ...options,
        headers,
      };

      const response = await fetch(url, config);
      
      // Try to parse JSON response
      let data;
      try {
        data = await response.json();
      } catch {
        // If response is not JSON, handle as text
        const text = await response.text();
        data = { message: text };
      }

      if (!response.ok) {
        return {
          error: data.error || data.message || `Request failed with status ${response.status}`,
        };
      }

      return { data };
    } catch (error) {
      // Log errors only in development
      if (process.env.NODE_ENV === 'development') {
        console.error('API request failed:', error);
      }
      return {
        error: error instanceof Error ? error.message : 'Network error. Please check your connection.',
      };
    }
  }

  // HTTP methods
  async get<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'GET' });
  }

  async post<T>(endpoint: string, data?: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: data instanceof FormData ? data : (data ? JSON.stringify(data) : undefined),
    });
  }

  async put<T>(endpoint: string, data?: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: data instanceof FormData ? data : (data ? JSON.stringify(data) : undefined),
    });
  }

  async delete<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }
  
  async patch<T>(endpoint: string, data?: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'PATCH',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  // Health check
  async healthCheck(): Promise<ApiResponse> {
    return this.get('/health');
  }
}

export const apiService = new ApiService();
export default apiService;
