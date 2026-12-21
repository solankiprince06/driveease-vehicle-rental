import { Request, Response, NextFunction } from 'express';
import { Booking } from '../models/Booking.js';
import { Vehicle } from '../models/Vehicle.js';
import { AppError } from '../utils/AppError.js';
import { sendResponse } from '../utils/apiResponse.js';
import {
  validateBookingDates,
  calculateTotalDays,
  findConflictingBookings
} from '../utils/bookingOverlap.js';

export const createBooking = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { vehicleId, startDate, endDate } = req.body;
    const userId = req.user!._id;

    const start = new Date(startDate);
    const end = new Date(endDate);

    // 1. Date validation
    const dateValidation = validateBookingDates(start, end);
    if (!dateValidation.valid) {
      return next(new AppError(dateValidation.error || 'Invalid booking dates', 400));
    }

    // 2. Check vehicle existence and general availability
    const vehicle = await Vehicle.findById(vehicleId);
    if (!vehicle) {
      return next(new AppError('Vehicle not found', 404));
    }

    if (!vehicle.isAvailable) {
      return next(new AppError('This vehicle is currently marked unavailable for rent', 400));
    }

    // 3. Double booking prevention (overlap check)
    const conflicts = await findConflictingBookings(vehicleId, start, end);
    if (conflicts.length > 0) {
      return next(
        new AppError(
          'Vehicle is already booked or reserved for the selected dates. Please choose different dates.',
          400
        )
      );
    }

    // 4. Server-side calculation of total days and price (stored as whole INR number)
    const totalDays = calculateTotalDays(start, end);
    const totalPrice = Math.round(totalDays * vehicle.pricePerDay);

    // 5. Create booking with user ID from JWT
    const booking = await Booking.create({
      user: userId,
      vehicle: vehicle._id,
      startDate: start,
      endDate: end,
      totalDays,
      totalPrice,
      status: 'pending'
    });

    const populatedBooking = await Booking.findById(booking._id).populate('vehicle');

    sendResponse(res, 201, 'Booking created successfully', {
      booking: populatedBooking
    });
  } catch (error) {
    next(error);
  }
};

export const getMyBookings = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = req.user!._id;

    const bookings = await Booking.find({ user: userId })
      .populate('vehicle')
      .sort({ createdAt: -1 });

    sendResponse(res, 200, 'User bookings retrieved successfully', { bookings });
  } catch (error) {
    next(error);
  }
};

export const cancelBooking = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const bookingId = req.params.id;
    const currentUser = req.user!;

    const booking = await Booking.findById(bookingId).populate('vehicle');
    if (!booking) {
      return next(new AppError('Booking not found', 404));
    }

    // Check ownership: only owner or admin can cancel
    const isOwner = booking.user.toString() === currentUser._id.toString();
    const isAdmin = currentUser.role === 'admin';

    if (!isOwner && !isAdmin) {
      return next(new AppError('You are not authorized to cancel this booking', 403));
    }

    // Allow cancel ONLY for pending or confirmed bookings
    if (booking.status !== 'pending' && booking.status !== 'confirmed') {
      return next(
        new AppError(
          `Cannot cancel booking with current status "${booking.status}". Only pending or confirmed bookings can be cancelled.`,
          400
        )
      );
    }

    // Allow cancel ONLY if booking has not started
    const now = new Date();
    if (new Date(booking.startDate) <= now) {
      return next(
        new AppError('Cannot cancel a booking that has already started or is in the past', 400)
      );
    }

    booking.status = 'cancelled';
    await booking.save();

    sendResponse(res, 200, 'Booking cancelled successfully', { booking });
  } catch (error) {
    next(error);
  }
};

export const getAllBookings = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { status, page = 1, limit = 10 } = req.query as any;

    const filter: Record<string, any> = {};
    if (status) {
      filter.status = status;
    }

    const currentPage = Math.max(1, Number(page));
    const itemsPerPage = Math.max(1, Math.min(50, Number(limit)));
    const skip = (currentPage - 1) * itemsPerPage;

    const [bookings, total] = await Promise.all([
      Booking.find(filter)
        .populate('user', 'name email phone')
        .populate('vehicle')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(itemsPerPage),
      Booking.countDocuments(filter)
    ]);

    sendResponse(res, 200, 'All bookings retrieved successfully', {
      bookings,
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

export const updateBookingStatus = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const bookingId = req.params.id;
    const { status } = req.body;

    const booking = await Booking.findById(bookingId).populate('vehicle');
    if (!booking) {
      return next(new AppError('Booking not found', 404));
    }

    // If admin is confirming, verify there isn't another confirmed booking overlapping
    if (status === 'confirmed') {
      const conflicts = await Booking.find({
        _id: { $ne: booking._id },
        vehicle: booking.vehicle._id,
        status: 'confirmed',
        startDate: { $lt: booking.endDate },
        endDate: { $gt: booking.startDate }
      });

      if (conflicts.length > 0) {
        return next(
          new AppError('Cannot confirm: another confirmed booking exists for these dates', 400)
        );
      }
    }

    booking.status = status;
    await booking.save();

    sendResponse(res, 200, `Booking status updated to ${status}`, { booking });
  } catch (error) {
    next(error);
  }
};

