import React, { useState, useEffect, useCallback } from 'react';
import {
  Car,
  Plus,
  Edit2,
  Trash2,
  Search,
  Check,
  X,
  AlertCircle,
  Eye,
  SlidersHorizontal
} from 'lucide-react';
import { vehiclesApi } from '../api/vehiclesApi';
import { Vehicle, VehicleType, FuelType, TransmissionType } from '../types';
import { Loader } from '../components/Loader';
import { Modal } from '../components/Modal';
import { useToast } from '../context/ToastContext';
import { formatCurrency } from '../utils/formatCurrency';

interface VehicleFormData {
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
}

const defaultFormData: VehicleFormData = {
  name: '',
  brand: '',
  type: 'car',
  pricePerDay: 1500,
  seats: 5,
  fuelType: 'petrol',
  transmission: 'automatic',
  description: '',
  imageUrl: '',
  isAvailable: true
};

export const AdminVehiclesPage: React.FC = () => {
  const { success, error: toastError } = useToast();

  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>('');

  // Form modal state
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [editingVehicleId, setEditingVehicleId] = useState<string | null>(null);
  const [formData, setFormData] = useState<VehicleFormData>(defaultFormData);
  const [formLoading, setFormLoading] = useState<boolean>(false);
  const [formError, setFormError] = useState<string>('');

  // Delete modal state
  const [deleteModalOpen, setDeleteModalOpen] = useState<boolean>(false);
  const [vehicleToDelete, setVehicleToDelete] = useState<Vehicle | null>(null);
  const [deleteLoading, setDeleteLoading] = useState<boolean>(false);

  const fetchVehicles = useCallback(async () => {
    try {
      const res = await vehiclesApi.getVehicles({ limit: 50, search: search || undefined });
      if (res.data?.vehicles) {
        setVehicles(res.data.vehicles);
      }
    } catch (err: any) {
      toastError(err.message || 'Failed to load vehicles');
    } finally {
      setLoading(false);
    }
  }, [search, toastError]);

  useEffect(() => {
    fetchVehicles();
  }, [fetchVehicles]);

  const handleOpenAddModal = () => {
    setEditingVehicleId(null);
    setFormData(defaultFormData);
    setFormError('');
    setModalOpen(true);
  };

  const handleOpenEditModal = (v: Vehicle) => {
    setEditingVehicleId(v._id);
    setFormData({
      name: v.name,
      brand: v.brand,
      type: v.type,
      pricePerDay: v.pricePerDay,
      seats: v.seats,
      fuelType: v.fuelType,
      transmission: v.transmission,
      description: v.description,
      imageUrl: v.imageUrl,
      isAvailable: v.isAvailable
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);
    setFormError('');

    try {
      if (editingVehicleId) {
        await vehiclesApi.updateVehicle(editingVehicleId, formData);
        success('Vehicle updated successfully');
      } else {
        await vehiclesApi.createVehicle(formData);
        success('New vehicle added to fleet');
      }
      setModalOpen(false);
      fetchVehicles();
    } catch (err: any) {
      setFormError(err.message || 'Operation failed');
      toastError(err.message || 'Operation failed');
    } finally {
      setFormLoading(false);
    }
  };

  const handleOpenDelete = (v: Vehicle) => {
    setVehicleToDelete(v);
    setDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!vehicleToDelete) return;
    setDeleteLoading(true);

    try {
      await vehiclesApi.deleteVehicle(vehicleToDelete._id);
      success('Vehicle deleted successfully');
      setDeleteModalOpen(false);
      setVehicleToDelete(null);
      fetchVehicles();
    } catch (err: any) {
      toastError(err.message || 'Cannot delete vehicle');
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900">Manage Fleet</h1>
          <p className="text-sm text-gray-500 mt-1">
            Create, modify, and monitor all vehicles in the rental system
          </p>
        </div>
        <button
          onClick={handleOpenAddModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Vehicle</span>
        </button>
      </div>

      {/* Search Input Bar */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3 pointer-events-none" />
          <input
            type="text"
            placeholder="Search fleet by name or brand..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Vehicles Table */}
      {loading ? (
        <Loader fullScreen text="Loading vehicle fleet catalog..." />
      ) : vehicles.length > 0 ? (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-gray-600">
              <thead className="bg-gray-50 text-gray-700 font-bold uppercase tracking-wider text-[11px] border-b border-gray-200">
                <tr>
                  <th className="py-3.5 px-4">Vehicle</th>
                  <th className="py-3.5 px-4">Type</th>
                  <th className="py-3.5 px-4">Tariff / Day</th>
                  <th className="py-3.5 px-4">Specs</th>
                  <th className="py-3.5 px-4">Availability</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {vehicles.map((v) => (
                  <tr key={v._id} className="hover:bg-gray-50 transition-colors">
                    {/* Vehicle Identity */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center space-x-3">
                        <img
                          src={v.imageUrl}
                          alt={v.name}
                          className="w-12 h-10 object-cover rounded-lg bg-gray-100"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = `/images/${v.type}-placeholder.svg`;
                          }}
                        />
                        <div>
                          <span className="font-bold text-gray-900 block text-sm">{v.name}</span>
                          <span className="text-[11px] text-gray-500">{v.brand}</span>
                        </div>
                      </div>
                    </td>

                    {/* Category */}
                    <td className="py-3.5 px-4">
                      <span className="capitalize px-2.5 py-1 bg-gray-100 text-gray-800 rounded-md font-semibold">
                        {v.type}
                      </span>
                    </td>

                    {/* Price */}
                    <td className="py-3.5 px-4 font-extrabold text-blue-600 text-sm">
                      {formatCurrency(v.pricePerDay)}
                    </td>

                    {/* Specs */}
                    <td className="py-3.5 px-4 capitalize">
                      {v.seats} seats • {v.fuelType} • {v.transmission}
                    </td>

                    {/* Available toggle status */}
                    <td className="py-3.5 px-4">
                      {v.isAvailable ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-green-50 text-green-700 border border-green-200">
                          Active & Ready
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-red-50 text-red-700 border border-red-200">
                          Unavailable
                        </span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right space-x-2">
                      <button
                        onClick={() => handleOpenEditModal(v)}
                        className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Edit vehicle"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleOpenDelete(v)}
                        className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete vehicle"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white p-12 text-center rounded-2xl border border-gray-200">
          <Car className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500 text-sm">No vehicles match your search filter.</p>
        </div>
      )}

      {/* Add / Edit Vehicle Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingVehicleId ? 'Edit Vehicle Specifications' : 'Add New Vehicle to Fleet'}
        maxWidth="lg"
      >
        <form onSubmit={handleFormSubmit} className="space-y-4">
          {formError && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-800 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Model Name</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Model 3 Long Range"
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Brand / Maker</label>
              <input
                type="text"
                required
                value={formData.brand}
                onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                placeholder="e.g. Tesla, Honda"
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Vehicle Category</label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value as VehicleType })}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none capitalize"
              >
                <option value="car">Car</option>
                <option value="bike">Bike</option>
                <option value="scooter">Scooter</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Price per Day (₹)</label>
              <input
                type="number"
                min="100"
                max="50000"
                step="1"
                required
                value={formData.pricePerDay}
                onChange={(e) => setFormData({ ...formData, pricePerDay: Math.round(Number(e.target.value)) })}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Seats Count</label>
              <input
                type="number"
                min="1"
                max="20"
                required
                value={formData.seats}
                onChange={(e) => setFormData({ ...formData, seats: Number(e.target.value) })}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Fuel Type</label>
              <select
                value={formData.fuelType}
                onChange={(e) => setFormData({ ...formData, fuelType: e.target.value as FuelType })}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none capitalize"
              >
                <option value="petrol">Petrol</option>
                <option value="diesel">Diesel</option>
                <option value="electric">Electric</option>
                <option value="hybrid">Hybrid</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Transmission</label>
              <select
                value={formData.transmission}
                onChange={(e) => setFormData({ ...formData, transmission: e.target.value as TransmissionType })}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none capitalize"
              >
                <option value="automatic">Automatic</option>
                <option value="manual">Manual</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Image URL</label>
              <input
                type="url"
                required
                value={formData.imageUrl}
                onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                placeholder="https://images.unsplash.com/..."
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Description</label>
            <textarea
              required
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Highlight features, driving style, luggage capacity..."
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2 pt-2">
            <input
              type="checkbox"
              id="isAvailable"
              checked={formData.isAvailable}
              onChange={(e) => setFormData({ ...formData, isAvailable: e.target.checked })}
              className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
            />
            <label htmlFor="isAvailable" className="text-xs font-bold text-gray-700">
              Vehicle is available for immediate rental
            </label>
          </div>

          <div className="flex gap-3 pt-4 border-t border-gray-100">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="w-1/2 py-2.5 border border-gray-300 rounded-lg text-sm font-semibold text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={formLoading}
              className="w-1/2 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold shadow-sm flex items-center justify-center gap-1.5"
            >
              {formLoading ? <Loader size="sm" /> : editingVehicleId ? 'Update Vehicle' : 'Create Vehicle'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Confirm Vehicle Deletion"
        maxWidth="sm"
      >
        <div className="space-y-4">
          <p className="text-xs text-gray-600">
            Are you sure you want to permanently remove{' '}
            <strong className="text-gray-900">{vehicleToDelete?.name}</strong> from the fleet?
          </p>
          <div className="p-3 bg-amber-50 rounded-lg border border-amber-200 text-xs text-amber-900">
            Note: System security prevents deleting vehicles that currently have pending or active bookings.
          </div>
          <div className="flex gap-3 pt-3 border-t border-gray-100">
            <button
              type="button"
              onClick={() => setDeleteModalOpen(false)}
              className="w-1/2 py-2 border border-gray-300 rounded-lg text-xs font-semibold text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirmDelete}
              disabled={deleteLoading}
              className="w-1/2 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-semibold shadow-sm"
            >
              {deleteLoading ? 'Deleting...' : 'Delete Vehicle'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

