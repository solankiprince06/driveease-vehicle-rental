import 'dotenv/config';

// End-to-end verification test script
const baseUrl = process.env.API_URL;
if (!baseUrl) {
  throw new Error('API_URL environment variable is required to run e2e-verification.js');
}
const healthUrl = `${baseUrl.replace(/\/+$/, '')}/health`;

async function runVerification() {
  console.log('--- STARTING COMPREHENSIVE END-TO-END FLOW VERIFICATION ---');
  let userCookie = '';
  let adminCookie = '';
  let vehicleId = '';
  let bookingId = '';

  // 1. Health check
  console.log('\n[1] Checking Health Endpoint...');
  const healthRes = await fetch(healthUrl);
  const healthData = await healthRes.json();
  console.log('Health Response:', healthData);
  if (healthData.status !== 'healthy') throw new Error('Health check failed');

  // 2. Register new user
  console.log('\n[2] Testing Registration...');
  const testEmail = `student_${Date.now()}@university.edu`;
  const regRes = await fetch(`${baseUrl}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Test Student',
      email: testEmail,
      password: 'Password@123',
      phone: '+15551234567'
    })
  });
  const regData = await regRes.json();
  console.log('Register Response Status:', regRes.status, 'Message:', regData.message);
  if (regRes.status !== 201) throw new Error('Registration failed: ' + JSON.stringify(regData));
  userCookie = regRes.headers.get('set-cookie')?.split(';')[0] || '';

  // 3. Login as User
  console.log('\n[3] Testing User Login...');
  const loginRes = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: testEmail,
      password: 'Password@123'
    })
  });
  const loginData = await loginRes.json();
  console.log('Login Response Status:', loginRes.status, 'User Name:', loginData.data?.user?.name);
  if (loginRes.status !== 200) throw new Error('Login failed: ' + JSON.stringify(loginData));
  userCookie = loginRes.headers.get('set-cookie')?.split(';')[0] || userCookie;

  // 4. Verify /auth/me
  console.log('\n[4] Testing GET /auth/me with Cookie...');
  const meRes = await fetch(`${baseUrl}/auth/me`, {
    headers: { Cookie: userCookie }
  });
  const meData = await meRes.json();
  console.log('GET /auth/me Response Role:', meData.data?.user?.role);
  if (meData.data?.user?.role !== 'user') throw new Error('User role incorrect');

  // 5. Search Vehicles
  console.log('\n[5] Testing Search Vehicles...');
  const vehiclesRes = await fetch(`${baseUrl}/vehicles?limit=5`);
  const vehiclesData = await vehiclesRes.json();
  console.log('Total Vehicles Found:', vehiclesData.data?.vehicles?.length);
  if (!vehiclesData.data?.vehicles?.length) throw new Error('No vehicles found');
  const sampleVehicle = vehiclesData.data.vehicles[0];
  vehicleId = sampleVehicle._id;
  console.log('Selected Vehicle for Booking Test:', sampleVehicle.name, `(₹${sampleVehicle.pricePerDay}/day)`);

  // 6. Create Booking
  console.log('\n[6] Testing Create Booking...');
  const startDate = new Date(Date.now() + 86400000 * 3).toISOString(); // 3 days from now
  const endDate = new Date(Date.now() + 86400000 * 6).toISOString(); // 6 days from now (3 days duration)
  const bookRes = await fetch(`${baseUrl}/bookings`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: userCookie
    },
    body: JSON.stringify({
      vehicleId,
      startDate,
      endDate
    })
  });
  const bookData = await bookRes.json();
  console.log('Booking Creation Status:', bookRes.status, 'Total Days:', bookData.data?.booking?.totalDays, 'Total Price: ₹' + bookData.data?.booking?.totalPrice);
  if (bookRes.status !== 201) throw new Error('Booking creation failed: ' + JSON.stringify(bookData));
  bookingId = bookData.data.booking._id;

  // 7. Test Double-Booking Overlap Rejection
  console.log('\n[7] Testing Double-Booking Overlap Protection...');
  const overlapStart = new Date(Date.now() + 86400000 * 4).toISOString(); // Overlaps days 3..6
  const overlapEnd = new Date(Date.now() + 86400000 * 7).toISOString();
  const overlapRes = await fetch(`${baseUrl}/bookings`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: userCookie
    },
    body: JSON.stringify({
      vehicleId,
      startDate: overlapStart,
      endDate: overlapEnd
    })
  });
  const overlapData = await overlapRes.json();
  console.log('Overlap Attempt Status:', overlapRes.status, 'Message:', overlapData.message);
  if (overlapRes.status === 400 && overlapData.message.includes('already booked')) {
    console.log('>>> OVERLAP REJECTION VERIFIED: Double-booking correctly prevented by server!');
  } else {
    throw new Error('Double booking was not properly rejected: ' + JSON.stringify(overlapData));
  }

  // 8. User Cancels Booking
  console.log('\n[8] Testing User Booking Cancellation...');
  const cancelRes = await fetch(`${baseUrl}/bookings/${bookingId}/cancel`, {
    method: 'PATCH',
    headers: { Cookie: userCookie }
  });
  const cancelData = await cancelRes.json();
  console.log('Cancel Status:', cancelRes.status, 'New Status:', cancelData.data?.booking?.status);
  if (cancelData.data?.booking?.status !== 'cancelled') throw new Error('Cancellation failed');

  // 9. Admin Login
  console.log('\n[9] Testing Admin Login...');
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminEmail || !adminPassword) {
    throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD environment variables are required for admin verification');
  }
  const adminLoginRes = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: adminEmail,
      password: adminPassword
    })
  });
  const adminLoginData = await adminLoginRes.json();
  console.log('Admin Login Status:', adminLoginRes.status, 'Role:', adminLoginData.data?.user?.role);
  if (adminLoginData.data?.user?.role !== 'admin') throw new Error('Admin role incorrect');
  adminCookie = adminLoginRes.headers.get('set-cookie')?.split(';')[0] || '';

  // 10. Admin Stats
  console.log('\n[10] Testing Admin Analytics API...');
  const statsRes = await fetch(`${baseUrl}/admin/stats`, {
    headers: { Cookie: adminCookie }
  });
  const statsData = await statsRes.json();
  console.log('Admin Stats:', statsData.data);
  if (statsRes.status !== 200) throw new Error('Admin stats failed');

  // 11. Admin Add Vehicle
  console.log('\n[11] Testing Admin Add Vehicle...');
  const newVehicleRes = await fetch(`${baseUrl}/vehicles`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: adminCookie
    },
    body: JSON.stringify({
      name: `Cyberquad Urban EV ${Date.now()}`,
      brand: 'Tesla',
      type: 'scooter',
      pricePerDay: 1500,
      seats: 2,
      fuelType: 'electric',
      transmission: 'automatic',
      description: 'Compact, zero-emission urban explorer.',
      imageUrl: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=800&q=80',
      isAvailable: true
    })
  });
  const newVehicleData = await newVehicleRes.json();
  console.log('Admin Add Vehicle Status:', newVehicleRes.status, 'Vehicle ID:', newVehicleData.data?.vehicle?._id);
  if (newVehicleRes.status !== 201) throw new Error('Admin add vehicle failed');

  console.log('\n======================================================');
  console.log('🎉 ALL END-TO-END FLOW TESTS COMPLETED WITH 100% SUCCESS!');
  console.log('======================================================\n');
}

runVerification().catch((err) => {
  console.error('\n❌ VERIFICATION TEST FAILED:', err);
  process.exit(1);
});

