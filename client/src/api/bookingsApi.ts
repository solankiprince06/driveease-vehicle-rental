import { apiClient } from './axiosClient';
import { ApiResponse, Booking, BookingStatus, PaginationInfo } from '../types';

export const bookingsApi = {
  createBooking: async (payload: {
    vehicleId: string;
    startDate: string;
    endDate: string;
  }) => {
    const res = await apiClient.post<ApiResponse<{ booking: Booking }>>(
      '/bookings',
      payload
    );
    return res.data;
  },

  getMyBookings: async () => {
    const res = await apiClient.get<ApiResponse<{ bookings: Booking[] }>>(
      '/bookings/my'
    );
    return res.data;
  },

  cancelBooking: async (id: string) => {
    const res = await apiClient.patch<ApiResponse<{ booking: Booking }>>(
      `/bookings/${id}/cancel`
    );
    return res.data;
  },

  getAllBookings: async (params?: { status?: BookingStatus; page?: number; limit?: number }) => {
    const searchParams = new URLSearchParams();
    if (params?.status) searchParams.append('status', params.status);
    if (params?.page) searchParams.append('page', params.page.toString());
    if (params?.limit) searchParams.append('limit', params.limit.toString());

    const res = await apiClient.get<
      ApiResponse<{ bookings: Booking[]; pagination: PaginationInfo }>
    >(`/bookings?${searchParams.toString()}`);
    return res.data;
  },

  updateBookingStatus: async (id: string, status: 'confirmed' | 'rejected' | 'completed') => {
    const res = await apiClient.patch<ApiResponse<{ booking: Booking }>>(
      `/bookings/${id}/status`,
      { status }
    );
    return res.data;
  }
};

