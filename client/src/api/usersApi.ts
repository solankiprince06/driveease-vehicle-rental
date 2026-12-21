import { apiClient } from './axiosClient';
import { ApiResponse, User } from '../types';

export const usersApi = {
  getUsers: async () => {
    const res = await apiClient.get<ApiResponse<{ users: User[] }>>('/users');
    return res.data;
  },

  updateProfile: async (data: {
    name?: string;
    phone?: string;
    currentPassword?: string;
    newPassword?: string;
  }) => {
    const res = await apiClient.patch<ApiResponse<{ user: User }>>('/users/me', data);
    return res.data;
  }
};

