import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  SlidersHorizontal,
  RotateCcw,
  Car,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { vehiclesApi } from '../api/vehiclesApi';
import { Vehicle, VehicleType, FuelType, TransmissionType, PaginationInfo } from '../types';
import { VehicleCard } from '../components/VehicleCard';
import { Loader } from '../components/Loader';

export const VehiclesPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Filters state initialized from URL search params
  const [search, setSearch] = useState<string>(searchParams.get('search') || '');
  const [type, setType] = useState<string>(searchParams.get('type') || '');
  const [fuelType, setFuelType] = useState<string>(searchParams.get('fuelType') || '');
  const [transmission, setTransmission] = useState<string>(searchParams.get('transmission') || '');
  const [minPrice, setMinPrice] = useState<string>(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState<string>(searchParams.get('maxPrice') || '');
  const [priceRange, setPriceRange] = useState<string>(() => {
    const min = searchParams.get('minPrice') || '';
    const max = searchParams.get('maxPrice') || '';
    if (!min && max === '1000') return 'under-1000';
    if (min === '1000' && max === '2500') return '1000-2500';
    if (min === '2500' && max === '5000') return '2500-5000';
    if (min === '5000' && !max) return 'above-5000';
    if (min || max) return 'custom';
    return '';
  });
  const [startDate, setStartDate] = useState<string>(searchParams.get('startDate') || '');
  const [endDate, setEndDate] = useState<string>(searchParams.get('endDate') || '');
  const [page, setPage] = useState<number>(Number(searchParams.get('page')) || 1);

  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo>({
    total: 0,
    page: 1,
    limit: 8,
    pages: 1
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [filterDrawerOpen, setFilterDrawerOpen] = useState<boolean>(false);

  const todayStr = new Date().toISOString().split('T')[0];

  const fetchVehicles = useCallback(async () => {
    setLoading(true);
    try {
      const res = await vehiclesApi.getVehicles({
        search: search || undefined,
        type: (type as VehicleType) || undefined,
        fuelType: (fuelType as FuelType) || undefined,
        transmission: (transmission as TransmissionType) || undefined,
        minPrice: minPrice ? Number(minPrice) : undefined,
        maxPrice: maxPrice ? Number(maxPrice) : undefined,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        page,
        limit: 8
      });

      if (res.data) {
        setVehicles(res.data.vehicles);
        setPagination(res.data.pagination);
      }
    } catch (err) {
      console.error('Error fetching vehicles:', err);
    } finally {
      setLoading(false);
    }
  }, [search, type, fuelType, transmission, minPrice, maxPrice, startDate, endDate, page]);

  useEffect(() => {
    fetchVehicles();
  }, [fetchVehicles]);

  const updateUrlParams = (newParams: Record<string, string | number>) => {
    const updated = new URLSearchParams(searchParams);
    Object.entries(newParams).forEach(([key, val]) => {
      if (val !== undefined && val !== '') {
        updated.set(key, val.toString());
      } else {
        updated.delete(key);
      }
    });
    setSearchParams(updated);
  };

  const handleFilterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    updateUrlParams({
      search,
      type,
      fuelType,
      transmission,
      minPrice,
      maxPrice,
      startDate,
      endDate,
      page: 1
    });
    setFilterDrawerOpen(false);
  };

  const handlePriceRangeSelect = (range: string) => {
    setPriceRange(range);
    if (range === 'under-1000') {
      setMinPrice('');
      setMaxPrice('1000');
    } else if (range === '1000-2500') {
      setMinPrice('1000');
      setMaxPrice('2500');
    } else if (range === '2500-5000') {
      setMinPrice('2500');
      setMaxPrice('5000');
    } else if (range === 'above-5000') {
      setMinPrice('5000');
      setMaxPrice('');
    } else if (range === '') {
      setMinPrice('');
      setMaxPrice('');
    }
  };

  const handleResetFilters = () => {
    setSearch('');
    setType('');
    setFuelType('');
    setTransmission('');
    setMinPrice('');
    setMaxPrice('');
    setPriceRange('');
    setStartDate('');
    setEndDate('');
    setPage(1);
    setSearchParams({});
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    updateUrlParams({ page: newPage });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-gray-900">Vehicle Fleet</h1>
        <p className="text-sm text-gray-500 mt-1">
          Explore {pagination.total} high-quality vehicles available for rent
        </p>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm mb-8">
        <form onSubmit={handleFilterSubmit} className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="w-5 h-5 text-gray-400 absolute left-3 top-3 pointer-events-none" />
              <input
                type="text"
                placeholder="Search by vehicle name or brand (e.g. Tesla, Honda)..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            {/* Toggle advanced filters */}
            <button
              type="button"
              onClick={() => setFilterDrawerOpen(!filterDrawerOpen)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 border border-gray-200 rounded-lg text-sm font-semibold text-gray-700 hover:bg-gray-50"
            >
              <SlidersHorizontal className="w-4 h-4 text-gray-500" />
              <span>Filters {type || fuelType || startDate ? '(Active)' : ''}</span>
            </button>

            {/* Apply Search */}
            <button
              type="submit"
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg shadow-sm"
            >
              Search
            </button>

            {/* Reset */}
            {(search || type || fuelType || transmission || minPrice || maxPrice || startDate || endDate) && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="px-3 py-2.5 text-gray-500 hover:text-gray-700 text-sm font-medium flex items-center gap-1"
                title="Reset all filters"
              >
                <RotateCcw className="w-4 h-4" />
                <span className="hidden sm:inline">Reset</span>
              </button>
            )}
          </div>

          {/* Advanced Filter Expansion */}
          {filterDrawerOpen && (
            <div className="pt-4 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-600 uppercase mb-1">
                  Category
                </label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none"
                >
                  <option value="">All Categories</option>
                  <option value="car">Car</option>
                  <option value="bike">Motorbike</option>
                  <option value="scooter">Scooter</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-600 uppercase mb-1">
                  Fuel Type
                </label>
                <select
                  value={fuelType}
                  onChange={(e) => setFuelType(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none"
                >
                  <option value="">All Fuels</option>
                  <option value="petrol">Petrol</option>
                  <option value="diesel">Diesel</option>
                  <option value="electric">Electric</option>
                  <option value="hybrid">Hybrid</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-600 uppercase mb-1">
                  Transmission
                </label>
                <select
                  value={transmission}
                  onChange={(e) => setTransmission(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none"
                >
                  <option value="">All Transmissions</option>
                  <option value="automatic">Automatic</option>
                  <option value="manual">Manual</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-600 uppercase mb-1">
                  Price per Day (₹)
                </label>
                <select
                  value={priceRange}
                  onChange={(e) => handlePriceRangeSelect(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none"
                >
                  <option value="">All Prices</option>
                  <option value="under-1000">Under ₹1,000</option>
                  <option value="1000-2500">₹1,000 to ₹2,500</option>
                  <option value="2500-5000">₹2,500 to ₹5,000</option>
                  <option value="above-5000">Above ₹5,000</option>
                  <option value="custom">Custom Range</option>
                </select>

                {priceRange === 'custom' && (
                  <div className="flex items-center gap-2 mt-2">
                    <input
                      type="number"
                      placeholder="Min ₹"
                      value={minPrice}
                      onChange={(e) => setMinPrice(e.target.value)}
                      className="w-1/2 px-2.5 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs focus:outline-none"
                    />
                    <span className="text-gray-400">-</span>
                    <input
                      type="number"
                      placeholder="Max ₹"
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(e.target.value)}
                      className="w-1/2 px-2.5 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs focus:outline-none"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-600 uppercase mb-1">
                  Available From
                </label>
                <input
                  type="date"
                  min={todayStr}
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-600 uppercase mb-1">
                  Available Until
                </label>
                <input
                  type="date"
                  min={startDate || todayStr}
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none"
                />
              </div>
            </div>
          )}
        </form>
      </div>

      {/* Vehicle Grid Content */}
      {loading ? (
        <Loader fullScreen text="Filtering available vehicles..." />
      ) : vehicles.length > 0 ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {vehicles.map((v) => (
              <VehicleCard key={v._id} vehicle={v} />
            ))}
          </div>

          {/* Pagination Controls */}
          {pagination.pages > 1 && (
            <div className="mt-12 flex items-center justify-between border-t border-gray-200 pt-6">
              <div className="text-sm text-gray-500">
                Showing page <span className="font-semibold text-gray-800">{pagination.page}</span> of{' '}
                <span className="font-semibold text-gray-800">{pagination.pages}</span> ({pagination.total} total)
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={pagination.page <= 1}
                  className="p-2 border border-gray-300 rounded-lg text-sm disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  <ChevronLeft className="w-5 h-5 text-gray-600" />
                </button>
                {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    onClick={() => handlePageChange(p)}
                    className={`w-9 h-9 rounded-lg text-sm font-semibold transition-colors ${
                      p === pagination.page
                        ? 'bg-blue-600 text-white'
                        : 'border border-gray-300 text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    {p}
                  </button>
                ))}
                <button
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={pagination.page >= pagination.pages}
                  className="p-2 border border-gray-300 rounded-lg text-sm disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  <ChevronRight className="w-5 h-5 text-gray-600" />
                </button>
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center max-w-lg mx-auto">
          <Car className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-gray-900">No Vehicles Found</h3>
          <p className="text-sm text-gray-500 mt-1 mb-6">
            We couldn't find any vehicles matching your selected search criteria or dates.
          </p>
          <button
            onClick={handleResetFilters}
            className="px-5 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700"
          >
            Clear All Filters
          </button>
        </div>
      )}
    </div>
  );
};

