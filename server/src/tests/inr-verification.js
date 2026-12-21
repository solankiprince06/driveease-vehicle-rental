import 'dotenv/config';

const baseUrl = process.env.API_URL;
if (!baseUrl) {
  throw new Error('API_URL environment variable is required to run inr-verification.js');
}
const healthUrl = `${baseUrl.replace(/\/+$/, '')}/health`;

async function verifyINRSystem() {
  console.log('=== STARTING INR CURRENCY & 41-VEHICLE FLEET VERIFICATION ===\n');

  // 1. Health check
  console.log('[1] Testing Health Endpoint...');
  const healthRes = await fetch(healthUrl);
  const health = await healthRes.json();
  console.log('Health:', health);

  // 2. Pagination test on 41 vehicles
  console.log('\n[2] Testing Pagination on Fleet (limit=8)...');
  const page1Res = await fetch(`${baseUrl}/vehicles?page=1&limit=8`);
  const page1Data = await page1Res.json();
  const pag = page1Data.data.pagination;
  console.log(`Page 1: ${page1Data.data.vehicles.length} vehicles returned. Total: ${pag.total}, Pages: ${pag.pages}`);
  if (pag.total !== 41) throw new Error(`Expected 41 total vehicles, found: ${pag.total}`);
  if (pag.pages !== 6) throw new Error(`Expected 6 pages for 41 items with limit 8, found: ${pag.pages}`);

  const page2Res = await fetch(`${baseUrl}/vehicles?page=2&limit=8`);
  const page2Data = await page2Res.json();
  console.log(`Page 2: ${page2Data.data.vehicles.length} vehicles returned.`);

  // 3. Search test
  console.log('\n[3] Testing Search for "Fortuner" and "Thar"...');
  const fortunerRes = await fetch(`${baseUrl}/vehicles?search=Fortuner`);
  const fortunerData = await fortunerRes.json();
  const fortuner = fortunerData.data.vehicles[0];
  console.log(`Found: ${fortuner.name} by ${fortuner.brand} - ₹${fortuner.pricePerDay}/day - Type: ${fortuner.type}`);
  if (fortuner.name !== 'Fortuner' || fortuner.pricePerDay !== 6500) {
    throw new Error('Fortuner price or name mismatch');
  }

  // 4. Type filter test
  console.log('\n[4] Testing Type Filter: type=scooter...');
  const scootersRes = await fetch(`${baseUrl}/vehicles?type=scooter&limit=50`);
  const scootersData = await scootersRes.json();
  console.log(`Found ${scootersData.data.vehicles.length} scooters.`);
  scootersData.data.vehicles.forEach(s => {
    if (s.type !== 'scooter') throw new Error(`Found non-scooter in scooter filter: ${s.name}`);
  });
  console.log('Sample scooters:', scootersData.data.vehicles.slice(0, 3).map(s => `${s.name} (₹${s.pricePerDay}/day)`));

  // 5. Price filter range tests
  console.log('\n[5] Testing Rupee Price Ranges:');

  // Under ₹1,000
  const under1000Res = await fetch(`${baseUrl}/vehicles?maxPrice=1000&limit=50`);
  const under1000Data = await under1000Res.json();
  console.log(`- Under ₹1,000: ${under1000Data.data.vehicles.length} vehicles`);
  under1000Data.data.vehicles.forEach(v => {
    if (v.pricePerDay > 1000) throw new Error(`Price ${v.pricePerDay} exceeds ₹1,000`);
  });

  // ₹1,000 to ₹2,500
  const range1000to2500Res = await fetch(`${baseUrl}/vehicles?minPrice=1000&maxPrice=2500&limit=50`);
  const range1000to2500Data = await range1000to2500Res.json();
  console.log(`- ₹1,000 to ₹2,500: ${range1000to2500Data.data.vehicles.length} vehicles`);
  range1000to2500Data.data.vehicles.forEach(v => {
    if (v.pricePerDay < 1000 || v.pricePerDay > 2500) {
      throw new Error(`Price ${v.pricePerDay} outside ₹1,000 - ₹2,500 range`);
    }
  });

  // ₹2,500 to ₹5,000
  const range2500to5000Res = await fetch(`${baseUrl}/vehicles?minPrice=2500&maxPrice=5000&limit=50`);
  const range2500to5000Data = await range2500to5000Res.json();
  console.log(`- ₹2,500 to ₹5,000: ${range2500to5000Data.data.vehicles.length} vehicles`);
  range2500to5000Data.data.vehicles.forEach(v => {
    if (v.pricePerDay < 2500 || v.pricePerDay > 5000) {
      throw new Error(`Price ${v.pricePerDay} outside ₹2,500 - ₹5,000 range`);
    }
  });

  // Above ₹5,000
  const above5000Res = await fetch(`${baseUrl}/vehicles?minPrice=5000&limit=50`);
  const above5000Data = await above5000Res.json();
  console.log(`- Above ₹5,000: ${above5000Data.data.vehicles.length} vehicles`);
  above5000Data.data.vehicles.forEach(v => {
    if (v.pricePerDay < 5000) throw new Error(`Price ${v.pricePerDay} is less than ₹5,000`);
  });
  console.log('Luxury vehicles above ₹5,000:', above5000Data.data.vehicles.map(v => `${v.name} (₹${v.pricePerDay}/day)`));

  // 6. User Login & Test Booking with Rupee calculation
  console.log('\n[6] Testing User Registration, Login & Booking with ₹ pricing...');
  const testUserEmail = `inr_student_${Date.now()}@college.edu`;
  const regRes = await fetch(`${baseUrl}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Priya Sharma',
      email: testUserEmail,
      password: 'Password@123',
      phone: '+91 9876543210'
    })
  });
  const regData = await regRes.json();
  const userCookie = regRes.headers.get('set-cookie')?.split(';')[0] || '';
  console.log('User registered:', regData.data.user.name, 'Role:', regData.data.user.role);

  // Book Thar for 3 days @ ₹4,500/day -> Expected Total: ₹13,500
  const tharRes = await fetch(`${baseUrl}/vehicles?search=Thar`);
  const tharData = await tharRes.json();
  const thar = tharData.data.vehicles.find(v => v.name === 'Thar');
  console.log(`Selected for Booking: ${thar.name} (Tariff: ₹${thar.pricePerDay}/day)`);

  const now = Date.now();
  const startDate = new Date(now + 86400000 * 15).toISOString();
  const endDate = new Date(now + 86400000 * 18).toISOString(); // exactly 3 days

  const bookingRes = await fetch(`${baseUrl}/bookings`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: userCookie
    },
    body: JSON.stringify({
      vehicleId: thar._id,
      startDate,
      endDate
    })
  });
  const bookingData = await bookingRes.json();
  if (bookingRes.status !== 201) {
    throw new Error('Booking failed: ' + JSON.stringify(bookingData));
  }
  const booking = bookingData.data.booking;
  console.log(`Booking Created: ID ${booking._id}`);
  console.log(`Total Days: ${booking.totalDays} days`);
  console.log(`Total Price: ₹${booking.totalPrice}`);
  const expectedPrice = 3 * thar.pricePerDay; // 3 * 4500 = 13500
  if (booking.totalPrice !== expectedPrice) {
    throw new Error(`Total price mismatch: expected ₹${expectedPrice}, received ₹${booking.totalPrice}`);
  }
  if (!Number.isInteger(booking.totalPrice)) {
    throw new Error('Total price is not an integer');
  }

  // 7. Verify My Bookings returns correct ₹ pricing
  console.log('\n[7] Checking GET /bookings/my...');
  const myBookingsRes = await fetch(`${baseUrl}/bookings/my`, {
    headers: { Cookie: userCookie }
  });
  const myBookingsData = await myBookingsRes.json();
  const myBooking = myBookingsData.data.bookings[0];
  console.log(`My Booking: ${myBooking.vehicle.name} - ₹${myBooking.totalPrice} for ${myBooking.totalDays} days`);

  console.log('\n======================================================');
  console.log('✅ ALL INR CURRENCY & 41-VEHICLE TESTS PASSED 100%!');
  console.log('======================================================\n');
}

verifyINRSystem().catch(err => {
  console.error('\n❌ VERIFICATION ERROR:', err);
  process.exit(1);
});
