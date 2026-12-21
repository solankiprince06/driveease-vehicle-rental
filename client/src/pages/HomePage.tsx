import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Search,
  Calendar,
  Car,
  ShieldCheck,
  Zap,
  Clock,
  ArrowRight,
  CheckCircle
} from 'lucide-react';
import { vehiclesApi } from '../api/vehiclesApi';
import { Vehicle, VehicleType } from '../types';
import { VehicleCard } from '../components/VehicleCard';
import { Loader } from '../components/Loader';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();

  // Search state
  const [vehicleType, setVehicleType] = useState<string>('');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');

  // Featured vehicles
  const [featuredVehicles, setFeaturedVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Set min date to today
  const todayStr = new Date().toISOString().split('T')[0];

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const res = await vehiclesApi.getVehicles({ limit: 4 });
        if (res.data?.vehicles) {
          setFeaturedVehicles(res.data.vehicles);
        }
      } catch (err) {
        console.error('Failed to load featured vehicles', err);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (vehicleType) params.append('type', vehicleType);
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    navigate(`/vehicles?${params.toString()}`);
  };

  return (
    <div className="space-y-16 pb-16">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-blue-900 via-blue-800 to-slate-900 text-white py-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
        {/* Subtle background glow */}
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-200 text-xs font-semibold mb-6">
              <Zap className="w-4 h-4 text-amber-400" />
              <span>Campus & City Vehicle Rental System</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
              Rent Premium Vehicles with Zero Booking Conflicts.
            </h1>
            <p className="mt-5 text-lg text-blue-100/90 leading-relaxed max-w-2xl">
              Verified cars, sports bikes, and urban scooters at student-friendly daily rates. Real-time availability checks ensure your chosen ride is guaranteed.
            </p>
          </div>

          {/* Quick Search & Filter Card */}
          <div className="mt-10 bg-white rounded-2xl shadow-2xl p-4 sm:p-6 text-gray-900 border border-gray-100 max-w-5xl">
            <form onSubmit={handleSearch} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Type Select */}
              <div>
                <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">
                  Vehicle Type
                </label>
                <div className="relative">
                  <select
                    value={vehicleType}
                    onChange={(e) => setVehicleType(e.target.value)}
                    className="w-full pl-3 pr-8 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  >
                    <option value="">All Vehicles</option>
                    <option value="car">Cars (Electric / Sedan / SUV)</option>
                    <option value="bike">Motorbikes</option>
                    <option value="scooter">Scooters</option>
                  </select>
                </div>
              </div>

              {/* Start Date */}
              <div>
                <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">
                  Pick-up Date
                </label>
                <div className="relative">
                  <input
                    type="date"
                    min={todayStr}
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* End Date */}
              <div>
                <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">
                  Return Date
                </label>
                <div className="relative">
                  <input
                    type="date"
                    min={startDate || todayStr}
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Submit CTA */}
              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full py-2.5 px-6 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm rounded-lg shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2"
                >
                  <Search className="w-4 h-4" />
                  <span>Check Availability</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Value Proposition Highlights */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm flex items-start space-x-4">
            <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 flex-shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900 text-base">Conflict-Free Bookings</h3>
              <p className="text-gray-500 text-xs mt-1.5 leading-relaxed">
                Server-enforced interval overlapping logic completely eliminates double-booking risks.
              </p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm flex items-start space-x-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 flex-shrink-0">
              <Zap className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900 text-base">Instant Transparent Pricing</h3>
              <p className="text-gray-500 text-xs mt-1.5 leading-relaxed">
                Clear daily tariffs computed strictly by the server. No surprise fees or checkout markup.
              </p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm flex items-start space-x-4">
            <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 flex-shrink-0">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900 text-base">Flexible Cancellation</h3>
              <p className="text-gray-500 text-xs mt-1.5 leading-relaxed">
                Plans change? Cancel any booking hassle-free directly from your dashboard before it starts.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Fleet Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-8 gap-4">
          <div>
            <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">Top Rated</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mt-1">
              Featured Vehicles
            </h2>
          </div>
          <Link
            to="/vehicles"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            <span>Explore All 40+ Vehicles</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <Loader size="lg" text="Loading fleet catalog..." />
        ) : featuredVehicles.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredVehicles.map((vehicle) => (
              <VehicleCard key={vehicle._id} vehicle={vehicle} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
            <Car className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 text-sm">No vehicles available at the moment.</p>
          </div>
        )}
      </section>

      {/* How It Works Section */}
      <section className="bg-blue-50 py-16 px-4 sm:px-6 lg:px-8 border-y border-blue-100">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">Simple Process</span>
            <h2 className="text-3xl font-extrabold text-gray-900 mt-1">
              How DriveEase Works
            </h2>
            <p className="text-gray-600 text-sm mt-2">
              Three streamlined steps from choosing your preferred model to getting your keys.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center relative">
              <div className="w-12 h-12 mx-auto rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-lg mb-4">
                1
              </div>
              <h3 className="text-base font-bold text-gray-900 mb-2">Browse & Select</h3>
              <p className="text-xs text-gray-500 leading-relaxed">
                Filter by vehicle category, price range, transmission, fuel, and seats to find the match for your trip.
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center relative">
              <div className="w-12 h-12 mx-auto rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-lg mb-4">
                2
              </div>
              <h3 className="text-base font-bold text-gray-900 mb-2">Pick Dates & Reserve</h3>
              <p className="text-xs text-gray-500 leading-relaxed">
                Select your pick-up and return dates. Our system verifies real-time calendar availability instantly.
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center relative">
              <div className="w-12 h-12 mx-auto rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-lg mb-4">
                3
              </div>
              <h3 className="text-base font-bold text-gray-900 mb-2">Drive & Return</h3>
              <p className="text-xs text-gray-500 leading-relaxed">
                Review your confirmation ticket, manage your booking status anytime, and enjoy your journey.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

