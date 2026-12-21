import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Car, Clock, AlertTriangle, ArrowRight, XCircle } from 'lucide-react';
import { bookingsApi } from '../api/bookingsApi';
import { Booking } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { Loader } from '../components/Loader';
import { Modal } from '../components/Modal';
import { useToast } from '../context/ToastContext';
import { formatCurrency } from '../utils/formatCurrency';

export const MyBookingsPage: React.FC = () => {
  const { success, error: toastError } = useToast();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [filterTab, setFilterTab] = useState<'all' | 'active' | 'completed' | 'cancelled'>('all');

  // Cancel modal state
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [cancelModalOpen, setCancelModalOpen] = useState<boolean>(false);
  const [cancelLoading, setCancelLoading] = useState<boolean>(false);

  const fetchBookings = useCallback(async () => {
    try {
      const res = await bookingsApi.getMyBookings();
      if (res.data?.bookings) {
        setBookings(res.data.bookings);
      }
    } catch (err: any) {
      toastError(err.message || 'Failed to fetch your bookings');
    } finally {
      setLoading(false);
    }
  }, [toastError]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const handleCancelClick = (b: Booking) => {
    setSelectedBooking(b);
    setCancelModalOpen(true);
  };

  const handleConfirmCancel = async () => {
    if (!selectedBooking) return;
    setCancelLoading(true);

    try {
      await bookingsApi.cancelBooking(selectedBooking._id);
      success('Booking cancelled successfully');
      setCancelModalOpen(false);
      setSelectedBooking(null);
      // Refresh list
      fetchBookings();
    } catch (err: any) {
      toastError(err.message || 'Failed to cancel booking');
    } finally {
      setCancelLoading(false);
    }
  };

  // Filter bookings according to active tab
  const filteredBookings = bookings.filter((b) => {
    if (filterTab === 'all') return true;
    if (filterTab === 'active') return b.status === 'pending' || b.status === 'confirmed';
    if (filterTab === 'completed') return b.status === 'completed';
    if (filterTab === 'cancelled') return b.status === 'cancelled' || b.status === 'rejected';
    return true;
  });

  const canCancel = (b: Booking) => {
    const isPendingOrConfirmed = b.status === 'pending' || b.status === 'confirmed';
    const notStarted = new Date(b.startDate) > new Date();
    return isPendingOrConfirmed && notStarted;
  };

  if (loading) {
    return <Loader fullScreen text="Loading your reservations..." />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900">My Bookings</h1>
          <p className="text-sm text-gray-500 mt-1">
            Track and manage all your past, present, and upcoming vehicle rentals
          </p>
        </div>
        <Link
          to="/vehicles"
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold shadow-sm"
        >
          <Car className="w-4 h-4" />
          <span>Rent Another Vehicle</span>
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 border-b border-gray-200 mb-6">
        {(['all', 'active', 'completed', 'cancelled'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setFilterTab(tab)}
            className={`py-2.5 px-4 text-sm font-medium border-b-2 capitalize transition-colors ${
              filterTab === tab
                ? 'border-blue-600 text-blue-600 font-bold'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            {tab} Rentals
          </button>
        ))}
      </div>

      {/* Bookings List */}
      {filteredBookings.length > 0 ? (
        <div className="space-y-4">
          {filteredBookings.map((b) => {
            const startDateStr = new Date(b.startDate).toLocaleDateString(undefined, {
              weekday: 'short',
              month: 'short',
              day: 'numeric',
              year: 'numeric'
            });
            const endDateStr = new Date(b.endDate).toLocaleDateString(undefined, {
              weekday: 'short',
              month: 'short',
              day: 'numeric',
              year: 'numeric'
            });

            return (
              <div
                key={b._id}
                className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow transition-shadow flex flex-col md:flex-row md:items-center justify-between gap-6"
              >
                {/* Vehicle Thumbnail & Info */}
                <div className="flex items-center space-x-4">
                  <div className="w-24 h-20 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                    <img
                      src={b.vehicle?.imageUrl}
                      alt={b.vehicle?.name || 'Vehicle'}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = `/images/${b.vehicle?.type || 'car'}-placeholder.svg`;
                      }}
                    />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-semibold text-gray-500 uppercase">
                        {b.vehicle?.brand}
                      </span>
                      <StatusBadge status={b.status} />
                    </div>
                    <h3 className="text-base font-bold text-gray-900">
                      {b.vehicle?.name || 'Vehicle Details'}
                    </h3>
                    <div className="text-xs text-gray-500 mt-1 flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-gray-400" />
                      <span>{startDateStr} &rarr; {endDateStr}</span>
                      <span className="font-semibold text-gray-700">({b.totalDays} {b.totalDays === 1 ? 'day' : 'days'})</span>
                    </div>
                  </div>
                </div>

                {/* Pricing & Actions */}
                <div className="flex items-center justify-between md:justify-end gap-6 pt-4 md:pt-0 border-t md:border-t-0 border-gray-100">
                  <div className="text-right">
                    <div className="text-xs text-gray-400 font-medium">Total Price</div>
                    <div className="text-xl font-extrabold text-blue-600">{formatCurrency(b.totalPrice)}</div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link
                      to={`/booking-confirmation/${b._id}`}
                      state={{ booking: b }}
                      className="px-3.5 py-2 border border-gray-200 hover:bg-gray-50 text-gray-700 text-xs font-semibold rounded-lg"
                    >
                      View Receipt
                    </Link>

                    {canCancel(b) && (
                      <button
                        onClick={() => handleCancelClick(b)}
                        className="px-3.5 py-2 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Cancel Booking</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center max-w-lg mx-auto">
          <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-gray-900">No Reservations Found</h3>
          <p className="text-sm text-gray-500 mt-1 mb-6">
            You do not have any {filterTab !== 'all' ? filterTab : ''} bookings registered in your account yet.
          </p>
          <Link
            to="/vehicles"
            className="px-5 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 inline-block"
          >
            Explore Vehicles
          </Link>
        </div>
      )}

      {/* Cancel Confirmation Modal */}
      <Modal
        isOpen={cancelModalOpen}
        onClose={() => setCancelModalOpen(false)}
        title="Cancel Vehicle Reservation"
        maxWidth="sm"
      >
        <div className="space-y-4">
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3 text-xs text-amber-900">
            <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Are you sure you want to cancel this booking?</p>
              <p className="mt-1">
                This will release the reserved dates for {selectedBooking?.vehicle?.name} and make it available for other drivers.
              </p>
            </div>
          </div>

          <div className="flex gap-3 pt-3 border-t border-gray-100">
            <button
              type="button"
              onClick={() => setCancelModalOpen(false)}
              className="w-1/2 py-2.5 border border-gray-300 rounded-lg text-sm font-semibold text-gray-700 hover:bg-gray-50"
            >
              Keep Booking
            </button>
            <button
              type="button"
              onClick={handleConfirmCancel}
              disabled={cancelLoading}
              className="w-1/2 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-semibold shadow-sm flex items-center justify-center gap-1.5"
            >
              {cancelLoading ? <Loader size="sm" /> : 'Confirm Cancel'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

