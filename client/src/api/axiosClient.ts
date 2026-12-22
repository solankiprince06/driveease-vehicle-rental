import axios, { AxiosError } from 'axios';

const rawApiUrl = import.meta.env.VITE_API_URL?.replace(/\/+$/, '');

if (!rawApiUrl) {
  throw new Error('VITE_API_URL environment variable is not set');
}

const API_BASE_URL = rawApiUrl.endsWith('/api') ? rawApiUrl : `${rawApiUrl}/api`;

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Response interceptor: handle 401s and format error messages
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ message?: string }>) => {
    // If receiving 401 unauthorized and not currently on login page, trigger logout event
    if (error.response?.status === 401) {
      const currentPath = window.location.pathname;
      if (
        !currentPath.includes('/login') &&
        !currentPath.includes('/register') &&
        currentPath !== '/'
      ) {
        // Dispatch custom event for AuthContext to pick up and clean state
        window.dispatchEvent(new CustomEvent('auth:unauthorized'));
      }
    }

    const message =
      error.response?.data?.message ||
      error.message ||
      'An unexpected network error occurred';

    return Promise.reject(new Error(message));
  }
);

