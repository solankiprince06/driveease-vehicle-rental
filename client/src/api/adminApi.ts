import { apiClient } from './axiosClient';
import { ApiResponse, AdminStats } from '../types';

export const adminApi = {
  getStats: async () => {
    const res = await apiClient.get<ApiResponse<AdminStats>>('/admin/stats');
    return res.data;
  }
};

