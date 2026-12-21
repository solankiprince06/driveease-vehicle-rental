import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Users,
  Fuel,
  Gauge,
  CheckCircle,
  Calendar,
  AlertCircle,
  ShieldCheck,
  ChevronLeft
} from 'lucide-react';
import { RupeeIcon } from '../components/RupeeIcon';
import { formatCurrency } from '../utils/formatCurrency';
import { vehiclesApi } from '../api/vehiclesApi';
import { bookingsApi } from '../api/bookingsApi';
import { Vehicle } from '../types';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Loader } from '../components/Loader';
import { Modal } from '../components/Modal';

export const VehicleDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { success, error: toastError } = useToast();

  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [bookingLoading, setBookingLoading] = useState<boolean>(false);

  // Booking form state
  const todayStr = new Date().toISOString().split('T')[0];
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [formError, setFormError] = useState<string>('');
  const [confirmModalOpen, setConfirmModalOpen] = useState<boolean>(false);

  useEffect(() => {
    const fetchVehicle = async () => {
      if (!id) return;
      try {
        const res = await vehiclesApi.getVehicleById(id);
        if (res.data?.vehicle) {
          setVehicle(res.data.vehicle);
        }
      } catch (err: any) {
        toastError(err.message || 'Failed to load vehicle details');
      } finally {
        setLoading(false);
      }
    };
    fetchVehicle();
  }, [id, toastError]);

  // Compute live estimated rental days and total price
  const calculateDaysAndPrice = () => {
    if (!startDate || !endDate || !vehicle) return { days: 0, total: 0 };
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diff = end.getTime() - start.getTime();
    if (diff <= 0) return { days: 0, total: 0 };
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    const effectiveDays = Math.max(1, days);
    return { days: effectiveDays, total: effectiveDays * vehicle.pricePerDay };
  };

  const { days: estimatedDays, total: estimatedTotal } = calculateDaysAndPrice();

  const handleBookingInitiate = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!user) {
      // Redirect to login with state back to this vehicle
      navigate('/login', { state: { from: { pathname: `/vehicles/${id}` } } });
      return;
    }

    if (!startDate || !endDate) {
      setFormError('Please select both pick-up and return dates.');
      return;
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (end <= start) {
      setFormError('Return date must be strictly after pick-up date.');
      return;
    }

    setConfirmModalOpen(true);
  };

  const handleConfirmBooking = async () => {
    if (!id || !vehicle) return;
    setBookingLoading(true);
    setFormError('');

    try {
      const res = await bookingsApi.createBooking({
        vehicleId: id,
        startDate: new Date(startDate).toISOString(),
        endDate: new Date(endDate).toISOString()
      });

      if (res.data?.booking) {
        success('Reservation confirmed successfully!');
        setConfirmModalOpen(false);
        navigate(`/booking-confirmation/${res.data.booking._id}`, {
          state: { booking: res.data.booking }
        });
      }
    } catch (err: any) {
      setFormError(err.message);
      toastError(err.message);
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return <Loader fullScreen text="Loading vehicle specifications..." />;
  }

  if (!vehicle) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold text-gray-900">Vehicle Not Found</h2>
        <p className="text-gray-500 mt-2">The vehicle you requested does not exist or has been removed.</p>
        <Link to="/vehicles" className="mt-6 inline-block px-5 py-2.5 bg-blue-600 text-white rounded-lg">
          Back to Vehicles
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Back button */}
      <Link
        to="/vehicles"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-gray-500 hover:text-blue-600 mb-6 transition-colors"
      >
        <ChevronLeft className="w-4 h-4" />
        <span>Back to Fleet Catalog</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Left 2 Cols: Vehicle Image & Specs */}
        <div className="lg:col-span-2 space-y-8">
          {/* Main Showcase Image */}
          <div className="relative rounded-2xl overflow-hidden shadow-sm border border-gray-200 bg-gray-100 h-80 sm:h-96">
            <img
              src={vehicle.imageUrl}
              alt={vehicle.name}
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src = `/images/${vehicle.type}-placeholder.svg`;
              }}
            />
            <div className="absolute top-4 left-4 flex gap-2">
              <span className="px-3 py-1 bg-white/90 backdrop-blur-md rounded-lg text-xs font-bold text-blue-900 uppercase tracking-wider shadow">
                {vehicle.type}
              </span>
              <span className="px-3 py-1 bg-blue-600 text-white rounded-lg text-xs font-bold uppercase tracking-wider shadow">
                {vehicle.brand}
              </span>
            </div>
            {!vehicle.isAvailable && (
              <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                <span className="bg-red-600 text-white font-bold px-6 py-2 rounded-xl text-lg shadow-xl">
                  Currently Unavailable
                </span>
              </div>
            )}
          </div>

          {/* Title & Description */}
          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900">
              {vehicle.name}
            </h1>
            <p className="mt-4 text-gray-600 leading-relaxed text-base">
              {vehicle.description}
            </p>
          </div>

          {/* Specifications Grid */}
          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4">
              Vehicle Specifications
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
              <div className="p-3 bg-gray-50 rounded-xl">
                <div className="flex items-center gap-1.5 text-gray-500 text-xs mb-1">
                  <Users className="w-4 h-4 text-blue-600" />
                  <span>Seating</span>
                </div>
                <span className="font-bold text-gray-900">{vehicle.seats} Passengers</span>
              </div>

              <div className="p-3 bg-gray-50 rounded-xl">
                <div className="flex items-center gap-1.5 text-gray-500 text-xs mb-1">
                  <Fuel className="w-4 h-4 text-blue-600" />
                  <span>Fuel Type</span>
                </div>
                <span className="font-bold text-gray-900 capitalize">{vehicle.fuelType}</span>
              </div>

              <div className="p-3 bg-gray-50 rounded-xl">
                <div className="flex items-center gap-1.5 text-gray-500 text-xs mb-1">
                  <Gauge className="w-4 h-4 text-blue-600" />
                  <span>Transmission</span>
                </div>
                <span className="font-bold text-gray-900 capitalize">{vehicle.transmission}</span>
              </div>

              <div className="p-3 bg-gray-50 rounded-xl">
                <div className="flex items-center gap-1.5 text-gray-500 text-xs mb-1">
                  <RupeeIcon className="w-4 h-4 text-blue-600" />
                  <span>Daily Rate</span>
                </div>
                <span className="font-bold text-blue-600">{formatCurrency(vehicle.pricePerDay)} / day</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Col: Booking Widget */}
        <div className="lg:col-span-1">
          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-lg sticky top-24">
            <div className="flex items-baseline justify-between pb-5 border-b border-gray-100">
              <div>
                <span className="text-3xl font-extrabold text-blue-600">{formatCurrency(vehicle.pricePerDay)}</span>
                <span className="text-xs text-gray-500 font-semibold"> / day</span>
              </div>
              <span className="text-xs px-2.5 py-1 bg-green-50 text-green-700 font-bold rounded-full border border-green-200">
                Guaranteed Available
              </span>
            </div>

            <form onSubmit={handleBookingInitiate} className="mt-6 space-y-4">
              {formError && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Start Date */}
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                  Pick-up Date
                </label>
                <div className="relative">
                  <input
                    type="date"
                    min={todayStr}
                    value={startDate}
                    onChange={(e) => {
                      setStartDate(e.target.value);
                      setFormError('');
                    }}
                    required
                    className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* End Date */}
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                  Return Date
                </label>
                <div className="relative">
                  <input
                    type="date"
                    min={startDate || todayStr}
                    value={endDate}
                    onChange={(e) => {
                      setEndDate(e.target.value);
                      setFormError('');
                    }}
                    required
                    className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Live Price Estimation Calculation */}
              {estimatedDays > 0 && (
                <div className="mt-4 p-4 bg-blue-50/70 rounded-xl border border-blue-100 space-y-2 text-xs">
                  <div className="flex justify-between text-gray-600">
                    <span>{formatCurrency(vehicle.pricePerDay)} × {estimatedDays} {estimatedDays === 1 ? 'day' : 'days'}</span>
                    <span>{formatCurrency(estimatedTotal)}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Collision Waiver / Taxes</span>
                    <span className="text-green-700 font-semibold">Included</span>
                  </div>
                  <div className="border-t border-blue-200 pt-2 flex justify-between font-bold text-sm text-gray-900">
                    <span>Total Price</span>
                    <span className="text-blue-600 text-base font-extrabold">{formatCurrency(estimatedTotal)}</span>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={!vehicle.isAvailable}
                className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-bold text-sm rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 mt-2"
              >
                <Calendar className="w-4 h-4" />
                <span>{user ? 'Proceed to Reserve' : 'Sign In to Book'}</span>
              </button>

              <div className="pt-3 border-t border-gray-100 flex items-center justify-center gap-1.5 text-[11px] text-gray-500">
                <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                <span>Free cancellation anytime before rental start</span>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      <Modal
        isOpen={confirmModalOpen}
        onClose={() => setConfirmModalOpen(false)}
        title="Confirm Vehicle Reservation"
        maxWidth="md"
      >
        <div className="space-y-4">
          <div className="p-3 bg-gray-50 rounded-xl flex items-center gap-3">
            <img
              src={vehicle.imageUrl}
              alt={vehicle.name}
              className="w-16 h-12 rounded-lg object-cover"
            />
            <div>
              <div className="font-bold text-sm text-gray-900">{vehicle.name}</div>
              <div className="text-xs text-gray-500 capitalize">{vehicle.brand} • {vehicle.type}</div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 bg-gray-50 rounded-lg">
              <span className="text-gray-500 block mb-0.5">Pick-up Date</span>
              <span className="font-bold text-gray-900">{startDate}</span>
            </div>
            <div className="p-3 bg-gray-50 rounded-lg">
              <span className="text-gray-500 block mb-0.5">Return Date</span>
              <span className="font-bold text-gray-900">{endDate}</span>
            </div>
          </div>

          <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg flex items-center justify-between text-xs">
            <div>
              <span className="font-semibold text-blue-900">Total Duration:</span>{' '}
              <span className="text-blue-700 font-bold">{estimatedDays} Days</span>
            </div>
            <div>
              <span className="font-semibold text-blue-900">Final Price:</span>{' '}
              <span className="text-blue-700 font-extrabold text-base">{formatCurrency(estimatedTotal)}</span>
            </div>
          </div>

          <div className="flex gap-3 pt-4 border-t border-gray-100">
            <button
              type="button"
              onClick={() => setConfirmModalOpen(false)}
              className="w-1/2 py-2.5 border border-gray-300 rounded-lg text-sm font-semibold text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirmBooking}
              disabled={bookingLoading}
              className="w-1/2 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold shadow-sm flex items-center justify-center gap-2"
            >
              {bookingLoading ? <Loader size="sm" /> : 'Confirm Booking'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

