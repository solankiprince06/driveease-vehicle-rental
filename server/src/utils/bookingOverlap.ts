import mongoose from 'mongoose';
import { Booking } from '../models/Booking.js';

/**
 * Pure function to check if two date intervals overlap.
 * Two intervals [startA, endA] and [startB, endB] overlap if and only if
 * startA < endB AND endA > startB.
 */
export const doIntervalsOverlap = (
  startA: Date,
  endA: Date,
  startB: Date,
  endB: Date
): boolean => {
  return startA.getTime() < endB.getTime() && endA.getTime() > startB.getTime();
};

/**
 * Calculates number of rental days between two dates.
 * Enforces at least 1 day for any valid same-day or next-day interval.
 */
export const calculateTotalDays = (startDate: Date, endDate: Date): number => {
  const diffMs = endDate.getTime() - startDate.getTime();
  if (diffMs <= 0) return 0;
  const days = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  return Math.max(1, days);
};

/**
 * Validates start and end dates according to business rules:
 * - Dates must be valid Date objects
 * - Start date must not be in the past (allowing for today)
 * - End date must be strictly after start date
 */
export const validateBookingDates = (
  startDate: Date,
  endDate: Date
): { valid: boolean; error?: string } => {
  if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
    return { valid: false, error: 'Invalid start or end date format' };
  }

  // Normalize today's date to midnight for comparison
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const startNormalized = new Date(startDate);
  startNormalized.setHours(0, 0, 0, 0);

  if (startNormalized.getTime() < today.getTime()) {
    return { valid: false, error: 'Start date cannot be in the past' };
  }

  if (endDate.getTime() <= startDate.getTime()) {
    return { valid: false, error: 'End date must be after start date' };
  }

  return { valid: true };
};

/**
 * Queries database for any conflicting pending or confirmed bookings
 * for the given vehicle and date range.
 */
export const findConflictingBookings = async (
  vehicleId: string | mongoose.Types.ObjectId,
  startDate: Date,
  endDate: Date,
  excludeBookingId?: string | mongoose.Types.ObjectId
) => {
  const query: Record<string, any> = {
    vehicle: vehicleId,
    status: { $in: ['pending', 'confirmed'] },
    startDate: { $lt: endDate },
    endDate: { $gt: startDate }
  };

  if (excludeBookingId) {
    query._id = { $ne: excludeBookingId };
  }

  return Booking.find(query);
};

