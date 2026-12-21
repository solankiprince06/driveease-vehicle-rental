export type Role = 'user' | 'admin';
export type VehicleType = 'car' | 'bike' | 'scooter';
export type FuelType = 'petrol' | 'diesel' | 'electric' | 'hybrid';
export type TransmissionType = 'manual' | 'automatic';
export type BookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed' | 'rejected';

export interface User {
  _id: string;
  name: string;
  email: string;
  role: Role;
  phone: string;
  createdAt: string;
  updatedAt?: string;
}

export interface Vehicle {
  _id: string;
  name: string;
  brand: string;
  type: VehicleType;
  pricePerDay: number;
  seats: number;
  fuelType: FuelType;
  transmission: TransmissionType;
  description: string;
  imageUrl: string;
  isAvailable: boolean;
  createdAt: string;
}

export interface Booking {
  _id: string;
  user: User | { _id: string; name: string; email: string; phone: string };
  vehicle: Vehicle;
  startDate: string;
  endDate: string;
  totalDays: number;
  totalPrice: number;
  status: BookingStatus;
  createdAt: string;
}

export interface PaginationInfo {
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
}

export interface AdminStats {
  totalUsers: number;
  totalVehicles: number;
  totalBookings: number;
  totalRevenue: number;
  bookingsPerStatus: {
    pending: number;
    confirmed: number;
    cancelled: number;
    completed: number;
    rejected: number;
  };
}

export interface VehicleFilters {
  search?: string;
  type?: VehicleType;
  fuelType?: FuelType;
  transmission?: TransmissionType;
  seats?: number;
  minPrice?: number;
  maxPrice?: number;
  startDate?: string;
  endDate?: string;
  isAvailable?: boolean;
  page?: number;
  limit?: number;
}

