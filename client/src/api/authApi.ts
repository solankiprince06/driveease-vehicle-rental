import { apiClient } from './axiosClient';
import { ApiResponse, User } from '../types';

export const authApi = {
  register: async (payload: {
    name: string;
    email: string;
    password: string;
    phone: string;
  }) => {
    const res = await apiClient.post<ApiResponse<{ user: User; token: string }>>(
      '/auth/register',
      payload
    );
    return res.data;
  },

  login: async (payload: { email: string; password: string }) => {
    const res = await apiClient.post<ApiResponse<{ user: User; token: string }>>(
      '/auth/login',
      payload
    );
    return res.data;
  },

  logout: async () => {
    const res = await apiClient.post<ApiResponse>('/auth/logout');
    return res.data;
  },

  getMe: async () => {
    const res = await apiClient.get<ApiResponse<{ user: User }>>('/auth/me');
    return res.data;
  }
};

