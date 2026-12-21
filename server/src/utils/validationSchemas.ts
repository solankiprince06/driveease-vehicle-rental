import { z } from 'zod';

// Strong password regex: min 8 chars, 1 uppercase, 1 lowercase, 1 number
export const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
export const passwordErrorMessage =
  'Password must be at least 8 characters long and contain at least one uppercase letter, one lowercase letter, and one number.';

// ObjectId regex (24 hex characters)
export const objectIdRegex = /^[0-9a-fA-F]{24}$/;

// Auth Schemas
export const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters').max(50, 'Name cannot exceed 50 characters'),
    email: z.string().trim().toLowerCase().email('Invalid email address'),
    password: z.string().regex(passwordRegex, passwordErrorMessage),
    phone: z.string().trim().min(7, 'Phone number must be at least 7 characters').max(20, 'Phone number cannot exceed 20 characters'),
    role: z.string().optional() // Ignored on registration, stripped by controller
  })
  .strict();

export const loginSchema = z
  .object({
    email: z.string().trim().toLowerCase().email('Invalid email address'),
    password: z.string().min(1, 'Password is required')
  })
  .strict();

// Vehicle Schemas
export const createVehicleSchema = z
  .object({
    name: z.string().trim().min(2, 'Vehicle name must be at least 2 characters'),
    brand: z.string().trim().min(1, 'Brand is required'),
    type: z.enum(['car', 'bike', 'scooter'], {
      errorMap: () => ({ message: 'Type must be car, bike, or scooter' })
    }),
    pricePerDay: z.coerce
      .number()
      .int('Price per day must be a whole number')
      .min(100, 'Price per day must be at least ₹100')
      .max(50000, 'Price per day cannot exceed ₹50,000'),
    seats: z.coerce.number().int().min(1, 'Seats must be at least 1').max(20, 'Seats cannot exceed 20'),
    fuelType: z.enum(['petrol', 'diesel', 'electric', 'hybrid'], {
      errorMap: () => ({ message: 'Fuel type must be petrol, diesel, electric, or hybrid' })
    }),
    transmission: z.enum(['manual', 'automatic'], {
      errorMap: () => ({ message: 'Transmission must be manual or automatic' })
    }),
    description: z.string().trim().min(5, 'Description must be at least 5 characters'),
    imageUrl: z.string().trim().min(1, 'Image URL is required'),
    isAvailable: z.boolean().optional().default(true)
  })
  .strict();

export const updateVehicleSchema = createVehicleSchema.partial().strict();

export const vehicleQuerySchema = z
  .object({
    search: z.string().optional(),
    type: z.enum(['car', 'bike', 'scooter']).optional(),
    fuelType: z.enum(['petrol', 'diesel', 'electric', 'hybrid']).optional(),
    transmission: z.enum(['manual', 'automatic']).optional(),
    seats: z.coerce.number().optional(),
    minPrice: z.coerce.number().optional(),
    maxPrice: z.coerce.number().optional(),
    isAvailable: z
      .string()
      .optional()
      .transform((val) => (val === undefined ? undefined : val === 'true')),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
    page: z.coerce.number().int().positive().optional().default(1),
    limit: z.coerce.number().int().positive().max(50).optional().default(10)
  })
  .strip();

// Booking Schemas
export const createBookingSchema = z
  .object({
    vehicleId: z.string().regex(objectIdRegex, 'Invalid vehicle ID format'),
    startDate: z.string().refine((val) => !isNaN(Date.parse(val)), {
      message: 'Invalid startDate format (must be valid ISO date string)'
    }),
    endDate: z.string().refine((val) => !isNaN(Date.parse(val)), {
      message: 'Invalid endDate format (must be valid ISO date string)'
    })
  })
  .strict();

export const updateBookingStatusSchema = z
  .object({
    status: z.enum(['confirmed', 'rejected', 'completed'], {
      errorMap: () => ({ message: 'Status must be confirmed, rejected, or completed' })
    })
  })
  .strict();

export const bookingQuerySchema = z
  .object({
    status: z.enum(['pending', 'confirmed', 'cancelled', 'completed', 'rejected']).optional(),
    page: z.coerce.number().int().positive().optional().default(1),
    limit: z.coerce.number().int().positive().max(50).optional().default(10)
  })
  .strip();

// User Schemas
export const updateProfileSchema = z
  .object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters').max(50).optional(),
    phone: z.string().trim().min(7, 'Phone must be at least 7 characters').max(20).optional(),
    currentPassword: z.string().optional(),
    newPassword: z.string().regex(passwordRegex, passwordErrorMessage).optional()
  })
  .strict()
  .refine(
    (data) => {
      if (data.newPassword && !data.currentPassword) {
        return false;
      }
      return true;
    },
    {
      message: 'Current password is required to set a new password',
      path: ['currentPassword']
    }
  );

