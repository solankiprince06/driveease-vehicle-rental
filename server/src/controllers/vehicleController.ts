import { Request, Response, NextFunction } from 'express';
import { Vehicle } from '../models/Vehicle.js';
import { Booking } from '../models/Booking.js';
import { AppError } from '../utils/AppError.js';
import { sendResponse } from '../utils/apiResponse.js';
import { validateBookingDates } from '../utils/bookingOverlap.js';

export const getVehicles = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const {
      search,
      type,
      fuelType,
      transmission,
      seats,
      minPrice,
      maxPrice,
      isAvailable,
      startDate,
      endDate,
      page = 1,
      limit = 10
    } = req.query as any;

    const filter: Record<string, any> = {};

    // Search by name or brand
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { brand: { $regex: search, $options: 'i' } }
      ];
    }

    if (type) filter.type = type;
    if (fuelType) filter.fuelType = fuelType;
    if (transmission) filter.transmission = transmission;
    if (seats) filter.seats = Number(seats);
    if (isAvailable !== undefined) filter.isAvailable = isAvailable;

    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.pricePerDay = {};
      if (minPrice !== undefined) filter.pricePerDay.$gte = Number(minPrice);
      if (maxPrice !== undefined) filter.pricePerDay.$lte = Number(maxPrice);
    }

    // Availability filter by requested dates
    if (startDate && endDate) {
      const start = new Date(startDate as string);
      const end = new Date(endDate as string);

      const dateValidation = validateBookingDates(start, end);
      if (!dateValidation.valid) {
        return next(new AppError(dateValidation.error || 'Invalid dates', 400));
      }

      // Find all vehicle IDs that have overlapping active/pending bookings
      const conflictingBookings = await Booking.find({
        status: { $in: ['pending', 'confirmed'] },
        startDate: { $lt: end },
        endDate: { $gt: start }
      }).select('vehicle');

      const unavailableVehicleIds = conflictingBookings.map((b) => b.vehicle);

      if (filter._id) {
        filter._id = { ...filter._id, $nin: unavailableVehicleIds };
      } else {
        filter._id = { $nin: unavailableVehicleIds };
      }

      // Automatically require isAvailable: true when querying for dates
      filter.isAvailable = true;
    }

    const currentPage = Math.max(1, Number(page));
    const itemsPerPage = Math.max(1, Math.min(50, Number(limit)));
    const skip = (currentPage - 1) * itemsPerPage;

    const [vehicles, total] = await Promise.all([
      Vehicle.find(filter).sort({ createdAt: -1 }).skip(skip).limit(itemsPerPage),
      Vehicle.countDocuments(filter)
    ]);

    sendResponse(res, 200, 'Vehicles retrieved successfully', {
      vehicles,
      pagination: {
        total,
        page: currentPage,
        limit: itemsPerPage,
        pages: Math.ceil(total / itemsPerPage)
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getVehicleById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);
    if (!vehicle) {
      return next(new AppError('Vehicle not found', 404));
    }
    sendResponse(res, 200, 'Vehicle details retrieved successfully', { vehicle });
  } catch (error) {
    next(error);
  }
};

export const createVehicle = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const vehicle = await Vehicle.create(req.body);
    sendResponse(res, 201, 'Vehicle created successfully', { vehicle });
  } catch (error) {
    next(error);
  }
};

export const updateVehicle = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const vehicle = await Vehicle.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    if (!vehicle) {
      return next(new AppError('Vehicle not found', 404));
    }

    sendResponse(res, 200, 'Vehicle updated successfully', { vehicle });
  } catch (error) {
    next(error);
  }
};

export const deleteVehicle = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const vehicleId = req.params.id;

    const vehicle = await Vehicle.findById(vehicleId);
    if (!vehicle) {
      return next(new AppError('Vehicle not found', 404));
    }

    // Check if vehicle has any active or upcoming bookings
    const activeBooking = await Booking.findOne({
      vehicle: vehicleId,
      status: { $in: ['pending', 'confirmed'] },
      endDate: { $gte: new Date() }
    });

    if (activeBooking) {
      return next(
        new AppError(
          'Cannot delete vehicle with active or upcoming bookings. Cancel or complete bookings first.',
          400
        )
      );
    }

    await Vehicle.findByIdAndDelete(vehicleId);
    sendResponse(res, 200, 'Vehicle deleted successfully');
  } catch (error) {
    next(error);
  }
};

