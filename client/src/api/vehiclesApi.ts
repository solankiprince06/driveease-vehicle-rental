import { apiClient } from './axiosClient';
import { ApiResponse, Vehicle, VehicleFilters, PaginationInfo } from '../types';

export const vehiclesApi = {
  getVehicles: async (filters: VehicleFilters = {}) => {
    const params = new URLSearchParams();
    if (filters.search) params.append('search', filters.search);
    if (filters.type) params.append('type', filters.type);
    if (filters.fuelType) params.append('fuelType', filters.fuelType);
    if (filters.transmission) params.append('transmission', filters.transmission);
    if (filters.seats) params.append('seats', filters.seats.toString());
    if (filters.minPrice !== undefined) params.append('minPrice', filters.minPrice.toString());
    if (filters.maxPrice !== undefined) params.append('maxPrice', filters.maxPrice.toString());
    if (filters.startDate) params.append('startDate', filters.startDate);
    if (filters.endDate) params.append('endDate', filters.endDate);
    if (filters.isAvailable !== undefined) params.append('isAvailable', filters.isAvailable.toString());
    if (filters.page) params.append('page', filters.page.toString());
    if (filters.limit) params.append('limit', filters.limit.toString());

    const res = await apiClient.get<
      ApiResponse<{ vehicles: Vehicle[]; pagination: PaginationInfo }>
    >(`/vehicles?${params.toString()}`);
    return res.data;
  },

  getVehicleById: async (id: string) => {
    const res = await apiClient.get<ApiResponse<{ vehicle: Vehicle }>>(`/vehicles/${id}`);
    return res.data;
  },

  createVehicle: async (data: Partial<Vehicle>) => {
    const res = await apiClient.post<ApiResponse<{ vehicle: Vehicle }>>('/vehicles', data);
    return res.data;
  },

  updateVehicle: async (id: string, data: Partial<Vehicle>) => {
    const res = await apiClient.put<ApiResponse<{ vehicle: Vehicle }>>(`/vehicles/${id}`, data);
    return res.data;
  },

  deleteVehicle: async (id: string) => {
    const res = await apiClient.delete<ApiResponse>(`/vehicles/${id}`);
    return res.data;
  }
};

