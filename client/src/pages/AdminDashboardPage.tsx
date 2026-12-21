import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Car,
  Calendar,
  TrendingUp,
  ShieldCheck,
  ArrowRight,
  Clock,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { RupeeIcon } from '../components/RupeeIcon';
import { formatCurrency } from '../utils/formatCurrency';
import { adminApi } from '../api/adminApi';
import { AdminStats } from '../types';
import { Loader } from '../components/Loader';
import { useToast } from '../context/ToastContext';

export const AdminDashboardPage: React.FC = () => {
  const { error: toastError } = useToast();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await adminApi.getStats();
        if (res.data) {
          setStats(res.data);
        }
      } catch (err: any) {
        toastError(err.message || 'Failed to fetch admin stats');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [toastError]);

  if (loading) {
    return <Loader fullScreen text="Loading administrative metrics..." />;
  }

  const breakdown = stats?.bookingsPerStatus || {
    pending: 0,
    confirmed: 0,
    cancelled: 0,
    completed: 0,
    rejected: 0
  };

  const totalBookingsCount = stats?.totalBookings || 1;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-amber-50 text-amber-800 text-xs font-bold uppercase tracking-wider mb-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Administrator Control Center</span>
          </div>
          <h1 className="text-3xl font-extrabold text-gray-900">Platform Analytics</h1>
        </div>
        <div className="flex gap-2">
          <Link
            to="/admin/vehicles"
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold shadow-sm flex items-center gap-1.5"
          >
            <Car className="w-4 h-4" />
            <span>Manage Fleet</span>
          </Link>
          <Link
            to="/admin/bookings"
            className="px-4 py-2 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 rounded-lg text-sm font-semibold shadow-sm flex items-center gap-1.5"
          >
            <Calendar className="w-4 h-4" />
            <span>Review Bookings</span>
          </Link>
        </div>
      </div>

      {/* Primary 4 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Revenue */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Total Revenue</span>
            <div className="text-3xl font-extrabold text-gray-900 mt-2">
              {formatCurrency(stats?.totalRevenue || 0)}
            </div>
            <span className="text-[11px] text-green-600 font-medium mt-1 inline-block">
              Confirmed & completed bookings
            </span>
          </div>
          <div className="w-12 h-12 bg-green-50 text-green-600 rounded-2xl flex items-center justify-center">
            <RupeeIcon className="w-6 h-6" />
          </div>
        </div>

        {/* Total Bookings */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Total Bookings</span>
            <div className="text-3xl font-extrabold text-gray-900 mt-2">
              {stats?.totalBookings || 0}
            </div>
            <span className="text-[11px] text-blue-600 font-medium mt-1 inline-block">
              All time client reservations
            </span>
          </div>
          <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center">
            <Calendar className="w-6 h-6" />
          </div>
        </div>

        {/* Total Fleet Vehicles */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Active Fleet</span>
            <div className="text-3xl font-extrabold text-gray-900 mt-2">
              {stats?.totalVehicles || 0}
            </div>
            <span className="text-[11px] text-gray-500 font-medium mt-1 inline-block">
              Cars, bikes, and scooters
            </span>
          </div>
          <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center">
            <Car className="w-6 h-6" />
          </div>
        </div>

        {/* Total Users */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Registered Users</span>
            <div className="text-3xl font-extrabold text-gray-900 mt-2">
              {stats?.totalUsers || 0}
            </div>
            <span className="text-[11px] text-gray-500 font-medium mt-1 inline-block">
              Students and campus drivers
            </span>
          </div>
          <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Visual Chart / Status Breakdown Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-6 sm:p-8 rounded-2xl border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-base font-bold text-gray-900">
              Booking Status Distribution
            </h3>
            <span className="text-xs text-gray-500">{stats?.totalBookings || 0} total bookings</span>
          </div>

          <div className="space-y-4">
            {/* Confirmed */}
            <div>
              <div className="flex justify-between text-xs font-bold mb-1">
                <span className="text-green-700 flex items-center gap-1.5">
                  <CheckCircle className="w-3.5 h-3.5" />
                  Confirmed
                </span>
                <span>{breakdown.confirmed} ({Math.round((breakdown.confirmed / totalBookingsCount) * 100)}%)</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
                <div
                  className="bg-green-500 h-3 rounded-full transition-all duration-500"
                  style={{ width: `${(breakdown.confirmed / totalBookingsCount) * 100}%` }}
                />
              </div>
            </div>

            {/* Pending */}
            <div>
              <div className="flex justify-between text-xs font-bold mb-1">
                <span className="text-amber-700 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  Pending Review
                </span>
                <span>{breakdown.pending} ({Math.round((breakdown.pending / totalBookingsCount) * 100)}%)</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
                <div
                  className="bg-amber-500 h-3 rounded-full transition-all duration-500"
                  style={{ width: `${(breakdown.pending / totalBookingsCount) * 100}%` }}
                />
              </div>
            </div>

            {/* Completed */}
            <div>
              <div className="flex justify-between text-xs font-bold mb-1">
                <span className="text-blue-700 flex items-center gap-1.5">
                  <CheckCircle className="w-3.5 h-3.5" />
                  Completed
                </span>
                <span>{breakdown.completed} ({Math.round((breakdown.completed / totalBookingsCount) * 100)}%)</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
                <div
                  className="bg-blue-500 h-3 rounded-full transition-all duration-500"
                  style={{ width: `${(breakdown.completed / totalBookingsCount) * 100}%` }}
                />
              </div>
            </div>

            {/* Cancelled */}
            <div>
              <div className="flex justify-between text-xs font-bold mb-1">
                <span className="text-gray-600 flex items-center gap-1.5">
                  <XCircle className="w-3.5 h-3.5" />
                  Cancelled
                </span>
                <span>{breakdown.cancelled} ({Math.round((breakdown.cancelled / totalBookingsCount) * 100)}%)</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
                <div
                  className="bg-gray-400 h-3 rounded-full transition-all duration-500"
                  style={{ width: `${(breakdown.cancelled / totalBookingsCount) * 100}%` }}
                />
              </div>
            </div>

            {/* Rejected */}
            <div>
              <div className="flex justify-between text-xs font-bold mb-1">
                <span className="text-red-700 flex items-center gap-1.5">
                  <XCircle className="w-3.5 h-3.5" />
                  Rejected
                </span>
                <span>{breakdown.rejected} ({Math.round((breakdown.rejected / totalBookingsCount) * 100)}%)</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
                <div
                  className="bg-red-500 h-3 rounded-full transition-all duration-500"
                  style={{ width: `${(breakdown.rejected / totalBookingsCount) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Quick Links & Shortcuts */}
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-gray-200 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-gray-900 mb-4">Quick Management Actions</h3>
            <div className="space-y-3">
              <Link
                to="/admin/vehicles"
                className="flex items-center justify-between p-3.5 bg-gray-50 hover:bg-blue-50 rounded-xl border border-gray-100 transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <Car className="w-5 h-5 text-blue-600" />
                  <div>
                    <div className="font-bold text-sm text-gray-900 group-hover:text-blue-600">Add or Edit Vehicle</div>
                    <div className="text-[11px] text-gray-500">Update rates, specs, and status</div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-blue-600" />
              </Link>

              <Link
                to="/admin/bookings?status=pending"
                className="flex items-center justify-between p-3.5 bg-gray-50 hover:bg-amber-50 rounded-xl border border-gray-100 transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-amber-600" />
                  <div>
                    <div className="font-bold text-sm text-gray-900 group-hover:text-amber-700">Review Pending Bookings</div>
                    <div className="text-[11px] text-gray-500">{breakdown.pending} reservations need attention</div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-amber-700" />
              </Link>

              <Link
                to="/admin/users"
                className="flex items-center justify-between p-3.5 bg-gray-50 hover:bg-purple-50 rounded-xl border border-gray-100 transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <Users className="w-5 h-5 text-purple-600" />
                  <div>
                    <div className="font-bold text-sm text-gray-900 group-hover:text-purple-600">User Directory</div>
                    <div className="text-[11px] text-gray-500">View registered driver accounts</div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-purple-600" />
              </Link>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-gray-100 text-[11px] text-gray-400">
            System running in development mode with local/Atlas MongoDB connection.
          </div>
        </div>
      </div>
    </div>
  );
};

