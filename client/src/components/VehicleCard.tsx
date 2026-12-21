import React from 'react';
import { Link } from 'react-router-dom';
import { Users, Fuel, Gauge, ArrowRight } from 'lucide-react';
import { Vehicle } from '../types';
import { formatCurrency } from '../utils/formatCurrency';

interface VehicleCardProps {
  vehicle: Vehicle;
}

export const VehicleCard: React.FC<VehicleCardProps> = ({ vehicle }) => {
  const typeColors: Record<string, string> = {
    car: 'bg-blue-100 text-blue-800',
    bike: 'bg-emerald-100 text-emerald-800',
    scooter: 'bg-purple-100 text-purple-800'
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col group">
      {/* Vehicle Image */}
      <div className="relative h-48 w-full bg-gray-100 overflow-hidden">
        <img
          src={vehicle.imageUrl}
          alt={vehicle.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
          onError={(e) => {
            // Fallback placeholder image per vehicle type
            (e.target as HTMLImageElement).src = `/images/${vehicle.type}-placeholder.svg`;
          }}
        />
        {/* Type Badge */}
        <span
          className={`absolute top-3 left-3 px-2.5 py-1 rounded-md text-xs font-semibold uppercase tracking-wider ${
            typeColors[vehicle.type] || 'bg-gray-100 text-gray-800'
          }`}
        >
          {vehicle.type}
        </span>
        {!vehicle.isAvailable && (
          <span className="absolute top-3 right-3 px-2.5 py-1 rounded-md text-xs font-semibold bg-red-600 text-white">
            Unavailable
          </span>
        )}
      </div>

      {/* Card Content */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">
            {vehicle.brand}
          </div>
          <h3 className="text-lg font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
            {vehicle.name}
          </h3>

          {/* Quick Specs */}
          <div className="grid grid-cols-3 gap-2 mt-4 py-3 border-y border-gray-100 text-xs text-gray-600">
            <div className="flex items-center gap-1">
              <Users className="w-3.5 h-3.5 text-gray-400" />
              <span>{vehicle.seats} {vehicle.seats === 1 ? 'Seat' : 'Seats'}</span>
            </div>
            <div className="flex items-center gap-1 capitalize">
              <Fuel className="w-3.5 h-3.5 text-gray-400" />
              <span>{vehicle.fuelType}</span>
            </div>
            <div className="flex items-center gap-1 capitalize">
              <Gauge className="w-3.5 h-3.5 text-gray-400" />
              <span>{vehicle.transmission}</span>
            </div>
          </div>
        </div>

        {/* Price & CTA */}
        <div className="mt-5 flex items-center justify-between pt-2">
          <div>
            <span className="text-2xl font-extrabold text-blue-600">{formatCurrency(vehicle.pricePerDay)}</span>
            <span className="text-xs text-gray-500 font-medium"> / day</span>
          </div>
          <Link
            to={`/vehicles/${vehicle._id}`}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg shadow-sm transition-colors"
          >
            <span>Rent Now</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
};

