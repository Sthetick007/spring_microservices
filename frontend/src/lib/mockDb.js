const now = () => new Date().toISOString();

const db = {
  users: [
    {
      id: 1,
      name: "Rahul Verma",
      email: "rider@demo.com",
      password: "password",
      role: "USER",
    },
    {
      id: 2,
      name: "Aman Driver",
      email: "driver@demo.com",
      password: "password",
      role: "DRIVER",
    },
  ],
  drivers: [
    {
      id: 1,
      userId: 2,
      vehicleNumber: "DL01AB1234",
      vehicleType: "Sedan",
      available: false,
      latitude: 28.6139,
      longitude: 77.209,
      rating: 5.0,
      createdAt: now(),
    },
  ],
  bookings: [],
};

let nextUserId = 3;
let nextDriverId = 2;
let nextBookingId = 101;

export function mockRegisterUser({ name, email, password, role }) {
  const exists = db.users.some((user) => user.email.toLowerCase() === email.toLowerCase());
  if (exists) {
    return { error: "Email is already exists...", message: "Something went wrong" };
  }
  const user = { id: nextUserId++, name, email, password, role };
  db.users.push(user);
  return { message: "User Registered Successfully", data: publicUser(user) };
}

export function mockLogin({ email, password }) {
  const user = db.users.find(
    (item) => item.email.toLowerCase() === email.toLowerCase() && item.password === password
  );
  if (!user) {
    return { error: "Email & Password is not match", message: "Something went wrong" };
  }
  return {
    data: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: `mock-jwt-for-${user.email}`,
    },
    message: "User loggedin Successfully",
  };
}

export function mockGetUser(email) {
  const user = db.users.find((item) => item.email.toLowerCase() === email.toLowerCase());
  return { data: user || null };
}

export function mockRegisterDriver(request) {
  const profile = {
    id: nextDriverId++,
    userId: request.userId,
    vehicleNumber: request.vehicleNumber,
    vehicleType: request.vehicleType,
    available: Boolean(request.available),
    latitude: Number(request.latitude),
    longitude: Number(request.longitude),
    rating: 5.0,
    createdAt: now(),
  };
  db.drivers = db.drivers.filter((driver) => driver.userId !== profile.userId);
  db.drivers.push(profile);
  return {
    success: true,
    message: "Driver registered successfully",
    data: { ...profile },
  };
}

export function mockToggleAvailability(userId) {
  const profile = getOrCreateDriver(userId);
  profile.available = !profile.available;
  return { ...profile };
}

export function mockUpdateLocation(userId, location) {
  const profile = getOrCreateDriver(userId);
  profile.latitude = Number(location.latitude);
  profile.longitude = Number(location.longitude);
  return { ...profile };
}

export function mockGetAvailableDrivers() {
  return db.drivers.filter((driver) => driver.available).map((driver) => ({ ...driver }));
}

export function mockRequestRide(request) {
  const booking = {
    id: nextBookingId++,
    riderId: request.riderId,
    driverId: null,
    pickupLocation: request.pickupLocation,
    dropLocation: request.dropLocation,
    pickupLat: Number(request.pickupLat),
    pickupLng: Number(request.pickupLng),
    dropLat: request.dropLat ? Number(request.dropLat) : null,
    dropLng: request.dropLng ? Number(request.dropLng) : null,
    status: "REQUESTED",
    fare: Number(request.fare || 0),
    vehicleType: request.vehicleType || "Prime Sedan",
    distanceKm: Number(request.distanceKm || 0),
    etaMin: Number(request.etaMin || 0),
    createdAt: now(),
  };
  db.bookings.push(booking);
  return { ...booking };
}

export function mockConfirmBooking(bookingId, driverId) {
  const booking = db.bookings.find((item) => item.id === Number(bookingId));
  if (!booking) throw new Error("Booking not found");
  booking.driverId = Number(driverId);
  booking.status = "CONFIRMED";
  if (!booking.fare) booking.fare = 249;
  return { ...booking };
}

export function mockCompleteRide(bookingId) {
  const booking = db.bookings.find((item) => item.id === Number(bookingId));
  if (!booking) throw new Error("Booking not found");
  booking.status = "COMPLETED";
  return { ...booking };
}

export function saveBooking(booking) {
  const index = db.bookings.findIndex((item) => item.id === Number(booking.id));
  if (index >= 0) db.bookings[index] = { ...db.bookings[index], ...booking };
  else db.bookings.push({ ...booking });
  return { ...booking };
}

export function getBooking(bookingId) {
  const booking = db.bookings.find((item) => item.id === Number(bookingId));
  return booking ? { ...booking } : null;
}

export function getDriverByUserId(userId) {
  const driver = db.drivers.find((item) => item.userId === Number(userId));
  return driver ? { ...driver } : null;
}

export function getUserById(userId) {
  const user = db.users.find((item) => item.id === Number(userId));
  return user ? publicUser(user) : null;
}

function getOrCreateDriver(userId) {
  let profile = db.drivers.find((driver) => driver.userId === Number(userId));
  if (!profile) {
    profile = {
      id: nextDriverId++,
      userId: Number(userId),
      vehicleNumber: "DL00TEMP",
      vehicleType: "Sedan",
      available: false,
      latitude: 28.6139,
      longitude: 77.209,
      rating: 5.0,
      createdAt: now(),
    };
    db.drivers.push(profile);
  }
  return profile;
}

function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}
