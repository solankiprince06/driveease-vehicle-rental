import React, { useState, useEffect } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import { CheckCircle2, Calendar, MapPin, ShieldCheck, Printer, ArrowRight, Car } from 'lucide-react';
import { bookingsApi } from '../api/bookingsApi';
import { Booking } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { Loader } from '../components/Loader';
import { formatCurrency } from '../utils/formatCurrency';

export const BookingConfirmationPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();

  const [booking, setBooking] = useState<Booking | null>(
    (location.state as any)?.booking || null
  );
  const [loading, setLoading] = useState<boolean>(!booking);

  useEffect(() => {
    if (!booking && id) {
      const fetchBooking = async () => {
        try {
          const res = await bookingsApi.getMyBookings();
          const found = res.data?.bookings.find((b) => b._id === id);
          if (found) {
            setBooking(found);
          }
        } catch (err) {
          console.error(err);
        } finally {
          setLoading(false);
        }
      };
      fetchBooking();
    }
  }, [id, booking]);

  if (loading) {
    return <Loader fullScreen text="Loading booking confirmation receipt..." />;
  }

  if (!booking) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold text-gray-900">Reservation Details Not Found</h2>
        <Link to="/my-bookings" className="mt-4 inline-block text-blue-600 font-semibold">
          Return to My Bookings
        </Link>
      </div>
    );
  }

  const startDateStr = new Date(booking.startDate).toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });
  const endDateStr = new Date(booking.endDate).toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
        {/* Success Header Banner */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white p-8 text-center">
          <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Reservation Confirmed!
          </h1>
          <p className="text-blue-100 text-sm mt-1">
            Booking Reference ID: <span className="font-mono font-bold text-white tracking-widest">{booking._id}</span>
          </p>
        </div>

        {/* Content Body */}
        <div className="p-6 sm:p-8 space-y-6">
          {/* Status & Vehicle Info */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-gray-100 gap-4">
            <div className="flex items-center space-x-4">
              <div className="w-20 h-16 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                <img
                  src={booking.vehicle?.imageUrl}
                  alt={booking.vehicle?.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = `/images/${booking.vehicle?.type || 'car'}-placeholder.svg`;
                  }}
                />
              </div>
              <div>
                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                  {booking.vehicle?.brand}
                </span>
                <h3 className="text-lg font-bold text-gray-900">{booking.vehicle?.name}</h3>
                <div className="text-xs text-gray-500 capitalize">
                  {booking.vehicle?.type} • {booking.vehicle?.transmission} • {booking.vehicle?.fuelType}
                </div>
              </div>
            </div>
            <div>
              <StatusBadge status={booking.status} />
            </div>
          </div>

          {/* Schedule Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
              <div className="flex items-center gap-2 text-xs font-bold text-gray-500 uppercase mb-1">
                <Calendar className="w-4 h-4 text-blue-600" />
                <span>Pick-up Details</span>
              </div>
              <p className="text-sm font-bold text-gray-900">{startDateStr}</p>
              <p className="text-xs text-gray-500 mt-0.5">Pick-up counter opens at 09:00 AM</p>
            </div>

            <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
              <div className="flex items-center gap-2 text-xs font-bold text-gray-500 uppercase mb-1">
                <Calendar className="w-4 h-4 text-blue-600" />
                <span>Return Details</span>
              </div>
              <p className="text-sm font-bold text-gray-900">{endDateStr}</p>
              <p className="text-xs text-gray-500 mt-0.5">Please return vehicle by 06:00 PM</p>
            </div>
          </div>

          {/* Price Breakdown */}
          <div className="p-4 bg-blue-50/70 rounded-xl border border-blue-100 space-y-2 text-xs">
            <div className="flex justify-between text-gray-600">
              <span>Daily Tariff Rate</span>
              <span>{formatCurrency(booking.vehicle?.pricePerDay)} / day</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Rental Duration</span>
              <span>{booking.totalDays} {booking.totalDays === 1 ? 'day' : 'days'}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Collision Damage Protection</span>
              <span className="text-green-700 font-semibold">Included</span>
            </div>
            <div className="border-t border-blue-200 pt-2 flex justify-between font-bold text-sm text-gray-900">
              <span>Grand Total</span>
              <span className="text-blue-600 text-lg font-extrabold">{formatCurrency(booking.totalPrice)}</span>
            </div>
          </div>

          {/* Pick-up Instructions */}
          <div className="p-4 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900 space-y-1">
            <div className="font-bold flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-amber-700" />
              <span>Campus Pick-up Station</span>
            </div>
            <p>
              Please present your university student/faculty ID and valid driver's license at the desk to collect vehicle keys.
            </p>
          </div>

          {/* Actions */}
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-3">
            <button
              onClick={() => window.print()}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 border border-gray-300 hover:bg-gray-50 text-gray-700 text-xs font-semibold rounded-lg"
            >
              <Printer className="w-4 h-4" />
              <span>Print Receipt</span>
            </button>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              <Link
                to="/my-bookings"
                className="w-full sm:w-auto text-center px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg shadow-sm"
              >
                Go to My Bookings
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

