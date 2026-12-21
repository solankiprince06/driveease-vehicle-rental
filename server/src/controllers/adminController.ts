import { Request, Response, NextFunction } from 'express';
import { User } from '../models/User.js';
import { Vehicle } from '../models/Vehicle.js';
import { Booking } from '../models/Booking.js';
import { sendResponse } from '../utils/apiResponse.js';

export const getAdminStats = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const [totalUsers, totalVehicles, totalBookings, statusBreakdown, revenueResult] =
      await Promise.all([
        User.countDocuments(),
        Vehicle.countDocuments(),
        Booking.countDocuments(),
        Booking.aggregate([
          {
            $group: {
              _id: '$status',
              count: { $sum: 1 }
            }
          }
        ]),
        // Revenue calculated from confirmed or completed bookings
        Booking.aggregate([
          {
            $match: {
              status: { $in: ['confirmed', 'completed'] }
            }
          },
          {
            $group: {
              _id: null,
              totalRevenue: { $sum: '$totalPrice' }
            }
          }
        ])
      ]);

    const bookingsPerStatus = {
      pending: 0,
      confirmed: 0,
      cancelled: 0,
      completed: 0,
      rejected: 0
    };

    statusBreakdown.forEach((item: { _id: string; count: number }) => {
      if (item._id in bookingsPerStatus) {
        (bookingsPerStatus as any)[item._id] = item.count;
      }
    });

    const totalRevenue = revenueResult.length > 0 ? revenueResult[0].totalRevenue : 0;

    sendResponse(res, 200, 'Admin statistics retrieved successfully', {
      totalUsers,
      totalVehicles,
      totalBookings,
      totalRevenue,
      bookingsPerStatus
    });
  } catch (error) {
    next(error);
  }
};

