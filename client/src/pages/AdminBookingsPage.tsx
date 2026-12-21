import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Calendar,
  CheckCircle,
  XCircle,
  Clock,
  Check,
  AlertCircle,
  User,
  Filter,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { bookingsApi } from '../api/bookingsApi';
import { Booking, BookingStatus, PaginationInfo } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { Loader } from '../components/Loader';
import { useToast } from '../context/ToastContext';
import { formatCurrency } from '../utils/formatCurrency';

export const AdminBookingsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { success, error: toastError } = useToast();

  const [statusFilter, setStatusFilter] = useState<string>(searchParams.get('status') || '');
  const [page, setPage] = useState<number>(Number(searchParams.get('page')) || 1);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo>({
    total: 0,
    page: 1,
    limit: 10,
    pages: 1
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await bookingsApi.getAllBookings({
        status: (statusFilter as BookingStatus) || undefined,
        page,
        limit: 10
      });

      if (res.data) {
        setBookings(res.data.bookings);
        setPagination(res.data.pagination);
      }
    } catch (err: any) {
      toastError(err.message || 'Failed to load bookings');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, page, toastError]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const handleStatusFilterChange = (newStatus: string) => {
    setStatusFilter(newStatus);
    setPage(1);
    const updated = new URLSearchParams(searchParams);
    if (newStatus) {
      updated.set('status', newStatus);
    } else {
      updated.delete('status');
    }
    updated.set('page', '1');
    setSearchParams(updated);
  };

  const handleUpdateStatus = async (
    bookingId: string,
    newStatus: 'confirmed' | 'rejected' | 'completed'
  ) => {
    setActionLoadingId(bookingId);
    try {
      await bookingsApi.updateBookingStatus(bookingId, newStatus);
      success(`Booking updated to ${newStatus}`);
      fetchBookings();
    } catch (err: any) {
      toastError(err.message || 'Status update failed');
    } finally {
      setActionLoadingId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900">Manage Bookings</h1>
          <p className="text-sm text-gray-500 mt-1">
            Review client reservations, approve requests, and finalize completed returns
          </p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-gray-200 pb-4">
        {[
          { label: 'All Bookings', value: '' },
          { label: 'Pending', value: 'pending' },
          { label: 'Confirmed', value: 'confirmed' },
          { label: 'Completed', value: 'completed' },
          { label: 'Cancelled', value: 'cancelled' },
          { label: 'Rejected', value: 'rejected' }
        ].map((tab) => (
          <button
            key={tab.value}
            onClick={() => handleStatusFilterChange(tab.value)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              statusFilter === tab.value
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Table Content */}
      {loading ? (
        <Loader fullScreen text="Loading reservations database..." />
      ) : bookings.length > 0 ? (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-gray-600">
              <thead className="bg-gray-50 text-gray-700 font-bold uppercase tracking-wider text-[11px] border-b border-gray-200">
                <tr>
                  <th className="py-3.5 px-4">Booking ID</th>
                  <th className="py-3.5 px-4">Customer</th>
                  <th className="py-3.5 px-4">Vehicle</th>
                  <th className="py-3.5 px-4">Dates & Duration</th>
                  <th className="py-3.5 px-4">Amount</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {bookings.map((b) => {
                  const customer = typeof b.user === 'object' ? b.user : null;
                  const startStr = new Date(b.startDate).toLocaleDateString();
                  const endStr = new Date(b.endDate).toLocaleDateString();

                  return (
                    <tr key={b._id} className="hover:bg-gray-50 transition-colors">
                      <td className="py-3.5 px-4 font-mono text-[11px] font-bold text-gray-500">
                        {b._id.slice(-6).toUpperCase()}
                      </td>

                      {/* Customer Info */}
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-gray-900">{customer?.name || 'User'}</div>
                        <div className="text-[11px] text-gray-500">{customer?.email}</div>
                        <div className="text-[10px] text-gray-400">{customer?.phone}</div>
                      </td>

                      {/* Vehicle Info */}
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-gray-900">{b.vehicle?.name || 'N/A'}</div>
                        <div className="text-[11px] text-gray-500 capitalize">
                          {b.vehicle?.brand} • {b.vehicle?.type}
                        </div>
                      </td>

                      {/* Rental Duration */}
                      <td className="py-3.5 px-4">
                        <div className="font-medium text-gray-900">
                          {startStr} &rarr; {endStr}
                        </div>
                        <div className="text-[11px] text-gray-500">
                          {b.totalDays} {b.totalDays === 1 ? 'day' : 'days'}
                        </div>
                      </td>

                      {/* Total Price */}
                      <td className="py-3.5 px-4 font-extrabold text-blue-600 text-sm">
                        {formatCurrency(b.totalPrice)}
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4">
                        <StatusBadge status={b.status} />
                      </td>

                      {/* Action buttons */}
                      <td className="py-3.5 px-4 text-right space-x-1.5 whitespace-nowrap">
                        {actionLoadingId === b._id ? (
                          <span className="text-xs text-gray-400">Updating...</span>
                        ) : (
                          <>
                            {b.status === 'pending' && (
                              <>
                                <button
                                  onClick={() => handleUpdateStatus(b._id, 'confirmed')}
                                  className="px-2.5 py-1 bg-green-50 hover:bg-green-100 text-green-700 border border-green-200 rounded-md font-bold text-[11px] transition-colors"
                                  title="Approve & confirm reservation"
                                >
                                  Confirm
                                </button>
                                <button
                                  onClick={() => handleUpdateStatus(b._id, 'rejected')}
                                  className="px-2.5 py-1 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 rounded-md font-bold text-[11px] transition-colors"
                                  title="Reject request"
                                >
                                  Reject
                                </button>
                              </>
                            )}

                            {b.status === 'confirmed' && (
                              <button
                                onClick={() => handleUpdateStatus(b._id, 'completed')}
                                className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-md font-bold text-[11px] transition-colors"
                                title="Mark rental as safely returned & completed"
                              >
                                Mark Completed
                              </button>
                            )}

                            {(b.status === 'completed' || b.status === 'cancelled' || b.status === 'rejected') && (
                              <span className="text-[11px] text-gray-400 italic">No action required</span>
                            )}
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          {pagination.pages > 1 && (
            <div className="p-4 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
              <div>
                Page {pagination.page} of {pagination.pages} ({pagination.total} total)
              </div>
              <div className="flex gap-2">
                <button
                  disabled={pagination.page <= 1}
                  onClick={() => {
                    setPage(pagination.page - 1);
                    const u = new URLSearchParams(searchParams);
                    u.set('page', (pagination.page - 1).toString());
                    setSearchParams(u);
                  }}
                  className="p-1.5 border border-gray-200 rounded-lg disabled:opacity-40"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  disabled={pagination.page >= pagination.pages}
                  onClick={() => {
                    setPage(pagination.page + 1);
                    const u = new URLSearchParams(searchParams);
                    u.set('page', (pagination.page + 1).toString());
                    setSearchParams(u);
                  }}
                  className="p-1.5 border border-gray-200 rounded-lg disabled:opacity-40"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white p-12 text-center rounded-2xl border border-gray-200">
          <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500 text-sm">No reservations match the current filter.</p>
        </div>
      )}
    </div>
  );
};

