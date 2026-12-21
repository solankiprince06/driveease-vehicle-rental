import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { Vehicle } from '../models/Vehicle.js';

interface VehicleSeedItem {
  name: string;
  brand: string;
  type: 'car' | 'bike' | 'scooter';
  pricePerDay: number;
  seats: number;
  fuelType: 'petrol' | 'diesel' | 'electric' | 'hybrid';
  transmission: 'manual' | 'automatic';
  description: string;
  imageUrl: string;
  isAvailable: boolean;
}

// Initial 10 vehicles with prices updated to Indian Rupees (₹)
const baseVehicles: VehicleSeedItem[] = [
  {
    name: 'Model 3 Long Range',
    brand: 'Tesla',
    type: 'car',
    pricePerDay: 4500,
    seats: 5,
    fuelType: 'electric',
    transmission: 'automatic',
    description: 'All-electric premium sedan with dual motor AWD, 350+ miles range, and autopilot capabilities.',
    imageUrl: '/images/car-placeholder.svg',
    isAvailable: true
  },
  {
    name: 'Civic Sport',
    brand: 'Honda',
    type: 'car',
    pricePerDay: 2500,
    seats: 5,
    fuelType: 'petrol',
    transmission: 'automatic',
    description: 'Reliable, fuel-efficient compact car equipped with Apple CarPlay, Android Auto, and Honda Sensing safety suite.',
    imageUrl: '/images/car-placeholder.svg',
    isAvailable: true
  },
  {
    name: 'RAV4 Hybrid AWD',
    brand: 'Toyota',
    type: 'car',
    pricePerDay: 3200,
    seats: 5,
    fuelType: 'hybrid',
    transmission: 'automatic',
    description: 'Versatile hybrid SUV offering spacious luggage capacity, excellent mileage, and all-weather confidence.',
    imageUrl: '/images/car-placeholder.svg',
    isAvailable: true
  },
  {
    name: '3 Series M Sport',
    brand: 'BMW',
    type: 'car',
    pricePerDay: 5500,
    seats: 5,
    fuelType: 'diesel',
    transmission: 'automatic',
    description: 'Executive luxury sedan with sporty handling, premium leather interior, and dynamic driving modes.',
    imageUrl: '/images/car-placeholder.svg',
    isAvailable: true
  },
  {
    name: 'Mustang GT Premium',
    brand: 'Ford',
    type: 'car',
    pricePerDay: 7500,
    seats: 4,
    fuelType: 'petrol',
    transmission: 'manual',
    description: 'Iconic 5.0L V8 muscle car delivering exhilarating exhaust notes and thrilling performance.',
    imageUrl: '/images/car-placeholder.svg',
    isAvailable: true
  },
  {
    name: 'Ninja 400 ABS',
    brand: 'Kawasaki',
    type: 'bike',
    pricePerDay: 1800,
    seats: 2,
    fuelType: 'petrol',
    transmission: 'manual',
    description: 'Lightweight sportbike with approachable ergonomics, responsive parallel-twin engine, and ABS brakes.',
    imageUrl: '/images/bike-placeholder.svg',
    isAvailable: true
  },
  {
    name: 'Iron 883',
    brand: 'Harley-Davidson',
    type: 'bike',
    pricePerDay: 2500,
    seats: 1,
    fuelType: 'petrol',
    transmission: 'manual',
    description: 'Aggressive bobber styling with an authentic 883cc Evolution V-Twin rumble and low seat height.',
    imageUrl: '/images/bike-placeholder.svg',
    isAvailable: true
  },
  {
    name: 'CB500X Adventure',
    brand: 'Honda',
    type: 'bike',
    pricePerDay: 2200,
    seats: 2,
    fuelType: 'petrol',
    transmission: 'manual',
    description: 'Rugged adventure touring bike built for both city commuting and cross-country exploratory weekend trips.',
    imageUrl: '/images/bike-placeholder.svg',
    isAvailable: true
  },
  {
    name: 'Primavera 150',
    brand: 'Vespa',
    type: 'scooter',
    pricePerDay: 800,
    seats: 2,
    fuelType: 'petrol',
    transmission: 'automatic',
    description: 'Timeless Italian scooter design with smooth twist-and-go automatic transmission and convenient under-seat storage.',
    imageUrl: '/images/scooter-placeholder.svg',
    isAvailable: true
  },
  {
    name: 'S01 Urban Electric',
    brand: 'Silence',
    type: 'scooter',
    pricePerDay: 700,
    seats: 2,
    fuelType: 'electric',
    transmission: 'automatic',
    description: 'Zero-emission high-tech electric urban scooter featuring a trolley-style removable battery pack and 80-mile city range.',
    imageUrl: '/images/scooter-placeholder.svg',
    isAvailable: true
  }
];

// 30 New Indian Vehicles
const newVehicles: VehicleSeedItem[] = [
  // --- CARS (12) ---
  {
    name: 'Alto K10',
    brand: 'Maruti Suzuki',
    type: 'car',
    fuelType: 'petrol',
    seats: 4,
    transmission: 'manual',
    pricePerDay: 1200,
    description: 'Budget-friendly, highly fuel-efficient compact hatchback perfect for effortless city commuting and tight parking.',
    imageUrl: '/images/car-placeholder.svg',
    isAvailable: true
  },
  {
    name: 'Swift',
    brand: 'Maruti Suzuki',
    type: 'car',
    fuelType: 'petrol',
    seats: 5,
    transmission: 'manual',
    pricePerDay: 1800,
    description: 'Sporty and reliable 5-seater hatchback with responsive handling, excellent mileage, and modern cabin comfort.',
    imageUrl: '/images/car-placeholder.svg',
    isAvailable: true
  },
  {
    name: 'i20',
    brand: 'Hyundai',
    type: 'car',
    fuelType: 'petrol',
    seats: 5,
    transmission: 'manual',
    pricePerDay: 2200,
    description: 'Premium hatchback featuring cutting-edge infotainment, sleek European styling, and smooth city driving.',
    imageUrl: '/images/car-placeholder.svg',
    isAvailable: true
  },
  {
    name: 'Tiago EV',
    brand: 'Tata',
    type: 'car',
    fuelType: 'electric',
    seats: 5,
    transmission: 'automatic',
    pricePerDay: 2000,
    description: 'Zero-emission, ultra-quiet electric hatchback with fast charging support and ideal range for daily campus and city commutes.',
    imageUrl: '/images/car-placeholder.svg',
    isAvailable: true
  },
  {
    name: 'City',
    brand: 'Honda',
    type: 'car',
    fuelType: 'petrol',
    seats: 5,
    transmission: 'automatic',
    pricePerDay: 3000,
    description: 'Refined luxury mid-size sedan with plush seating, legendary i-VTEC engine smoothness, and spacious legroom.',
    imageUrl: '/images/car-placeholder.svg',
    isAvailable: true
  },
  {
    name: 'Creta',
    brand: 'Hyundai',
    type: 'car',
    fuelType: 'diesel',
    seats: 5,
    transmission: 'manual',
    pricePerDay: 3500,
    description: "India's favorite compact SUV offering commanding road presence, panoramic comfort, and punchy diesel torque.",
    imageUrl: '/images/car-placeholder.svg',
    isAvailable: true
  },
  {
    name: 'Seltos',
    brand: 'Kia',
    type: 'car',
    fuelType: 'petrol',
    seats: 5,
    transmission: 'automatic',
    pricePerDay: 3600,
    description: 'Feature-packed contemporary SUV with seamless automatic transmission, futuristic cockpit, and supreme highway stability.',
    imageUrl: '/images/car-placeholder.svg',
    isAvailable: true
  },
  {
    name: 'Nexon EV',
    brand: 'Tata',
    type: 'car',
    fuelType: 'electric',
    seats: 5,
    transmission: 'automatic',
    pricePerDay: 3200,
    description: 'Long-range electric SUV with 5-star safety rating, zippy acceleration, and advanced regenerative braking.',
    imageUrl: '/images/car-placeholder.svg',
    isAvailable: true
  },
  {
    name: 'Scorpio-N',
    brand: 'Mahindra',
    type: 'car',
    fuelType: 'diesel',
    seats: 7,
    transmission: 'manual',
    pricePerDay: 4200,
    description: 'The Big Daddy of SUVs with robust body-on-frame chassis, 7-seater capacity, and dominant all-terrain capability.',
    imageUrl: '/images/car-placeholder.svg',
    isAvailable: true
  },
  {
    name: 'Thar',
    brand: 'Mahindra',
    type: 'car',
    fuelType: 'diesel',
    seats: 4,
    transmission: 'manual',
    pricePerDay: 4500,
    description: 'Iconic 4x4 off-roader with convertible top, rugged styling, and high ground clearance for thrill-seeking adventures.',
    imageUrl: '/images/car-placeholder.svg',
    isAvailable: true
  },
  {
    name: 'Innova Crysta',
    brand: 'Toyota',
    type: 'car',
    fuelType: 'diesel',
    seats: 7,
    transmission: 'manual',
    pricePerDay: 4800,
    description: 'Unmatched long-distance touring comfort with captain seats, legendary Toyota reliability, and cavernous luggage space.',
    imageUrl: '/images/car-placeholder.svg',
    isAvailable: true
  },
  {
    name: 'Fortuner',
    brand: 'Toyota',
    type: 'car',
    fuelType: 'diesel',
    seats: 7,
    transmission: 'automatic',
    pricePerDay: 6500,
    description: 'Flagship full-size 4x4 SUV delivering immense power, muscular styling, and premium highway cruising.',
    imageUrl: '/images/car-placeholder.svg',
    isAvailable: true
  },

  // --- BIKES (10) ---
  {
    name: 'Splendor Plus',
    brand: 'Hero',
    type: 'bike',
    fuelType: 'petrol',
    seats: 2,
    transmission: 'manual',
    pricePerDay: 400,
    description: "India's most trusted commuter motorcycle offering unmatched fuel efficiency, low maintenance, and comfortable riding.",
    imageUrl: '/images/bike-placeholder.svg',
    isAvailable: true
  },
  {
    name: 'Shine',
    brand: 'Honda',
    type: 'bike',
    fuelType: 'petrol',
    seats: 2,
    transmission: 'manual',
    pricePerDay: 450,
    description: 'Refined 125cc commuter bike with smooth 5-speed gearbox, silent start system, and effortless handling.',
    imageUrl: '/images/bike-placeholder.svg',
    isAvailable: true
  },
  {
    name: 'Pulsar 150',
    brand: 'Bajaj',
    type: 'bike',
    fuelType: 'petrol',
    seats: 2,
    transmission: 'manual',
    pricePerDay: 550,
    description: 'The definitive sporty commuter motorcycle with twin disc brakes, aggressive wolf-eyed headlamp, and punchy pickup.',
    imageUrl: '/images/bike-placeholder.svg',
    isAvailable: true
  },
  {
    name: 'Apache RTR 160',
    brand: 'TVS',
    type: 'bike',
    fuelType: 'petrol',
    seats: 2,
    transmission: 'manual',
    pricePerDay: 600,
    description: 'Race-inspired motorcycle with sharp throttle response, digital console with race telemetry, and glide-through traffic technology.',
    imageUrl: '/images/bike-placeholder.svg',
    isAvailable: true
  },
  {
    name: 'R15 V4',
    brand: 'Yamaha',
    type: 'bike',
    fuelType: 'petrol',
    seats: 2,
    transmission: 'manual',
    pricePerDay: 900,
    description: 'Aerodynamic supersport machine with aerodynamic fairing, upside-down front forks, and quickshifter for track enthusiasts.',
    imageUrl: '/images/bike-placeholder.svg',
    isAvailable: true
  },
  {
    name: 'Hunter 350',
    brand: 'Royal Enfield',
    type: 'bike',
    fuelType: 'petrol',
    seats: 2,
    transmission: 'manual',
    pricePerDay: 900,
    description: 'Compact and nimble retro-roadster powered by the refined 350cc J-series engine, built for vibrant city streets.',
    imageUrl: '/images/bike-placeholder.svg',
    isAvailable: true
  },
  {
    name: 'Classic 350',
    brand: 'Royal Enfield',
    type: 'bike',
    fuelType: 'petrol',
    seats: 2,
    transmission: 'manual',
    pricePerDay: 1000,
    description: 'Timeless vintage cruiser with signature thump, cushioned split touring seats, and nostalgic metallic finishes.',
    imageUrl: '/images/bike-placeholder.svg',
    isAvailable: true
  },
  {
    name: 'Duke 200',
    brand: 'KTM',
    type: 'bike',
    fuelType: 'petrol',
    seats: 2,
    transmission: 'manual',
    pricePerDay: 1100,
    description: 'Razor-sharp streetfighter with aggressive naked styling, high-revving DOHC engine, and lightweight trellis frame.',
    imageUrl: '/images/bike-placeholder.svg',
    isAvailable: true
  },
  {
    name: 'Dominar 400',
    brand: 'Bajaj',
    type: 'bike',
    fuelType: 'petrol',
    seats: 2,
    transmission: 'manual',
    pricePerDay: 1300,
    description: 'Muscular power-cruiser built for cross-country touring with full LED lighting, twin-channel ABS, and factory touring visor.',
    imageUrl: '/images/bike-placeholder.svg',
    isAvailable: true
  },
  {
    name: 'Himalayan',
    brand: 'Royal Enfield',
    type: 'bike',
    fuelType: 'petrol',
    seats: 2,
    transmission: 'manual',
    pricePerDay: 1400,
    description: 'Purpose-built adventure tourer with long-travel suspension, dual-purpose tires, and switchable rear ABS for rough trails.',
    imageUrl: '/images/bike-placeholder.svg',
    isAvailable: true
  },

  // --- SCOOTERS (8) ---
  {
    name: 'Activa 6G',
    brand: 'Honda',
    type: 'scooter',
    fuelType: 'petrol',
    seats: 2,
    transmission: 'automatic',
    pricePerDay: 450,
    description: "India's highest selling automatic scooter with metal body durability, telescopic front suspension, and smooth engine.",
    imageUrl: '/images/scooter-placeholder.svg',
    isAvailable: true
  },
  {
    name: 'Jupiter',
    brand: 'TVS',
    type: 'scooter',
    fuelType: 'petrol',
    seats: 2,
    transmission: 'automatic',
    pricePerDay: 450,
    description: 'Extremely comfortable family scooter with external fuel filling, LED headlamp, and spacious floorboard.',
    imageUrl: '/images/scooter-placeholder.svg',
    isAvailable: true
  },
  {
    name: 'Fascino 125',
    brand: 'Yamaha',
    type: 'scooter',
    fuelType: 'petrol',
    seats: 2,
    transmission: 'automatic',
    pricePerDay: 450,
    description: 'Retro-chic European styled lightweight scooter with hybrid power-assist engine and striking curves.',
    imageUrl: '/images/scooter-placeholder.svg',
    isAvailable: true
  },
  {
    name: 'Maestro Edge 125',
    brand: 'Hero',
    type: 'scooter',
    fuelType: 'petrol',
    seats: 2,
    transmission: 'automatic',
    pricePerDay: 450,
    description: 'Edgy, bold urban scooter equipped with Bluetooth turn-by-turn navigation, diamond-cut alloys, and sharp graphics.',
    imageUrl: '/images/scooter-placeholder.svg',
    isAvailable: true
  },
  {
    name: 'Access 125',
    brand: 'Suzuki',
    type: 'scooter',
    fuelType: 'petrol',
    seats: 2,
    transmission: 'automatic',
    pricePerDay: 500,
    description: 'Class-leading 125cc pickup with retro chrome highlights, large under-seat storage, and dual-tone premium seat.',
    imageUrl: '/images/scooter-placeholder.svg',
    isAvailable: true
  },
  {
    name: 'iQube',
    brand: 'TVS',
    type: 'scooter',
    fuelType: 'electric',
    seats: 2,
    transmission: 'automatic',
    pricePerDay: 600,
    description: 'Connected silent electric scooter with smart TFT display, reverse parking assist, and dependable real-world range.',
    imageUrl: '/images/scooter-placeholder.svg',
    isAvailable: true
  },
  {
    name: 'S1 Pro',
    brand: 'Ola',
    type: 'scooter',
    fuelType: 'electric',
    seats: 2,
    transmission: 'automatic',
    pricePerDay: 650,
    description: 'High-performance futuristic electric scooter featuring hyper-speed mode, built-in speakers, and cruise control.',
    imageUrl: '/images/scooter-placeholder.svg',
    isAvailable: true
  },
  {
    name: '450X',
    brand: 'Ather',
    type: 'scooter',
    fuelType: 'electric',
    seats: 2,
    transmission: 'automatic',
    pricePerDay: 700,
    description: 'Intelligent smart electric scooter with Google Maps navigation, warp drive acceleration, and rapid public grid charging.',
    imageUrl: '/images/scooter-placeholder.svg',
    isAvailable: true
  }
];

export const seedDatabase = async () => {
  try {
    if (!env.ADMIN_EMAIL || !env.ADMIN_PASSWORD) {
      throw new Error('Missing ADMIN_EMAIL or ADMIN_PASSWORD environment variables for seeding.');
    }

    console.log('[Seed] Connecting to MongoDB...');
    await mongoose.connect(env.MONGO_URI);
    console.log('[Seed] Database connected successfully.');

    // 1. Seed or Update Admin Account
    console.log(`[Seed] Checking for admin account: ${env.ADMIN_EMAIL}`);
    const existingAdmin = await User.findOne({ email: env.ADMIN_EMAIL });

    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(env.ADMIN_PASSWORD, salt);

    if (existingAdmin) {
      existingAdmin.role = 'admin';
      existingAdmin.name = env.ADMIN_NAME;
      existingAdmin.phone = env.ADMIN_PHONE;
      existingAdmin.password = hashedPassword;
      await existingAdmin.save();
      console.log(`[Seed] Existing admin account (${env.ADMIN_EMAIL}) updated.`);
    } else {
      await User.create({
        name: env.ADMIN_NAME,
        email: env.ADMIN_EMAIL,
        password: hashedPassword,
        role: 'admin',
        phone: env.ADMIN_PHONE
      });
      console.log(`[Seed] Admin user created successfully: ${env.ADMIN_EMAIL}`);
    }

    // 2. Add vehicles WITHOUT deleting existing data
    console.log('[Seed] Seeding vehicle fleet without deleting existing data...');
    const allVehiclesToSeed = [...baseVehicles, ...newVehicles];

    let insertedCount = 0;
    let skippedCount = 0;
    let updatedPriceCount = 0;

    for (const item of allVehiclesToSeed) {
      const existing = await Vehicle.findOne({ name: item.name });
      if (existing) {
        skippedCount++;
        // If an existing vehicle has an old USD price (< 100), update it to the proper INR rate
        if (existing.pricePerDay < 100) {
          existing.pricePerDay = item.pricePerDay;
          await existing.save();
          updatedPriceCount++;
        }
      } else {
        await Vehicle.create(item);
        insertedCount++;
      }
    }

    // Also update any other legacy vehicles with old USD price (< 100)
    const legacyLowPriced = await Vehicle.find({ pricePerDay: { $lt: 100 } });
    for (const v of legacyLowPriced) {
      v.pricePerDay = Math.max(100, Math.round(v.pricePerDay * 50));
      await v.save();
      updatedPriceCount++;
    }

    const totalVehiclesCount = await Vehicle.countDocuments();
    console.log(`[Seed] New vehicles inserted: ${insertedCount}`);
    console.log(`[Seed] Existing vehicles skipped (no duplicates): ${skippedCount}`);
    if (updatedPriceCount > 0) {
      console.log(`[Seed] Legacy vehicles updated to INR whole numbers: ${updatedPriceCount}`);
    }
    console.log(`[Seed] Total vehicles in database: ${totalVehiclesCount}`);

    console.log('--------------------------------------------------');
    console.log('Seeding completed successfully!');
    console.log(`Admin Email:    ${env.ADMIN_EMAIL}`);
    console.log(`Total Vehicles: ${totalVehiclesCount}`);
    console.log('--------------------------------------------------');

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('[Seed Error]:', error);
    process.exit(1);
  }
};

// Execute if run directly
seedDatabase();
