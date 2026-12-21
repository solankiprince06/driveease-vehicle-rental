import mongoose, { Document, Schema, Model } from 'mongoose';

export type VehicleType = 'car' | 'bike' | 'scooter';
export type FuelType = 'petrol' | 'diesel' | 'electric' | 'hybrid';
export type TransmissionType = 'manual' | 'automatic';

export interface IVehicle extends Document {
  _id: mongoose.Types.ObjectId;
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
  createdAt: Date;
  updatedAt: Date;
}

const vehicleSchema = new Schema<IVehicle>(
  {
    name: {
      type: String,
      required: [true, 'Vehicle name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters']
    },
    brand: {
      type: String,
      required: [true, 'Brand is required'],
      trim: true,
      index: true
    },
    type: {
      type: String,
      required: [true, 'Vehicle type is required'],
      enum: {
        values: ['car', 'bike', 'scooter'],
        message: '{VALUE} is not a valid vehicle type'
      },
      index: true
    },
    pricePerDay: {
      type: Number,
      required: [true, 'Price per day is required'],
      min: [100, 'Price per day must be at least ₹100'],
      max: [50000, 'Price per day cannot exceed ₹50,000'],
      validate: {
        validator: Number.isInteger,
        message: 'Price per day must be a whole number'
      },
      index: true
    },
    seats: {
      type: Number,
      required: [true, 'Seats count is required'],
      min: [1, 'Seats must be at least 1'],
      max: [20, 'Seats cannot exceed 20']
    },
    fuelType: {
      type: String,
      required: [true, 'Fuel type is required'],
      enum: ['petrol', 'diesel', 'electric', 'hybrid']
    },
    transmission: {
      type: String,
      required: [true, 'Transmission is required'],
      enum: ['manual', 'automatic']
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters']
    },
    imageUrl: {
      type: String,
      required: [true, 'Image URL is required'],
      trim: true
    },
    isAvailable: {
      type: Boolean,
      default: true,
      index: true
    }
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret: any) {
        delete ret.__v;
        return ret;
      }
    }
  }
);

// Compound indexes for searching/filtering
vehicleSchema.index({ name: 'text', brand: 'text', description: 'text' });
vehicleSchema.index({ type: 1, isAvailable: 1, pricePerDay: 1 });

export const Vehicle: Model<IVehicle> = mongoose.model<IVehicle>('Vehicle', vehicleSchema);

