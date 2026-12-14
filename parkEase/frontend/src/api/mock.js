// ============================================================
// Mock data layer (temporary, frontend-only simulation)
//
// Used while the Express backend routes are not ready yet.
// Every mock function mirrors the REAL endpoint contract:
// same routes, same payload shapes, same business rules
// (slot booking via Available -> Reserved, cancellation only
// when Reserved, entry/exit transitions, fee = ceil(hours)
// x hourlyRate with a 1-hour minimum).
//
// To switch to the real backend: set VITE_USE_MOCK=false
// (or remove it) and run the backend. Page code does not change.
// ============================================================

const delay = (ms = 350) => new Promise((resolve) => setTimeout(resolve, ms));

let idCounter = 1000;
const nextId = (prefix) => `${prefix}-${++idCounter}`;

const clone = (value) => JSON.parse(JSON.stringify(value));

// ---------------- Users ----------------
// Public registration ALWAYS creates a driver. Admin is seeded server-side.
const users = [
  {
    _id: 'user-driver-1',
    name: 'Aarav Sharma',
    email: 'driver@parkease.demo',
    password: 'driver123',
    role: 'driver',
  },
  {
    _id: 'user-admin-1',
    name: 'Priya Admin',
    email: 'admin@parkease.demo',
    password: 'admin123',
    role: 'admin',
  },
];

const publicUser = (u) => ({ _id: u._id, name: u.name, email: u.email, role: u.role });

// ---------------- Slots ----------------
// Car ₹30/hr, Bike ₹10/hr (approved seed rates).
function buildSlots() {
  const slots = [];
  let n = 0;
  for (let floor = 1; floor <= 2; floor++) {
    for (let i = 1; i <= 6; i++) {
      const vehicleType = i % 2 === 0 ? 'Bike' : 'Car';
      n += 1;
      slots.push({
        _id: `slot-${n}`,
        slotNumber: `F${floor}-${String(i).padStart(2, '0')}`,
        floor,
        vehicleType,
        hourlyRate: vehicleType === 'Car' ? 30 : 10,
        status: 'Available',
      });
    }
  }
  // Seed a realistic mix so every status is visible in the UI.
  slots[1].status = 'Reserved'; // F1-02 Bike
  slots[3].status = 'Occupied'; // F1-04 Bike
  slots[5].status = 'Occupied'; // F1-06 Bike
  slots[7].status = 'Reserved'; // F2-02 Bike
  slots[9].status = 'Occupied'; // F2-04 Bike
  return slots;
}

let slots = buildSlots();

// ---------------- Bookings ----------------
const now = Date.now();
const HOUR = 3600000;

let bookings = [
  {
    _id: 'booking-1',
    userId: 'user-driver-1',
    userName: 'Aarav Sharma',
    slotId: 'slot-2', // F1-02 Reserved
    vehicleNumber: 'KA01AB1234',
    vehicleType: 'Bike',
    bookingStatus: 'Reserved',
    entryTime: null,
    exitTime: null,
    totalFee: 0,
    createdAt: new Date(now - 2 * HOUR).toISOString(),
  },
  {
    _id: 'booking-2',
    userId: 'user-driver-1',
    userName: 'Aarav Sharma',
    slotId: 'slot-4', // F1-04 Occupied
    vehicleNumber: 'KA05CD5678',
    vehicleType: 'Bike',
    bookingStatus: 'Active',
    entryTime: new Date(now - 2.4 * HOUR).toISOString(),
    exitTime: null,
    totalFee: 0,
    createdAt: new Date(now - 3 * HOUR).toISOString(),
  },
  {
    _id: 'booking-3',
    userId: 'user-driver-1',
    userName: 'Aarav Sharma',
    slotId: 'slot-6', // F1-06 Occupied (completed below after exit)
    vehicleNumber: 'KA03EF9012',
    vehicleType: 'Bike',
    bookingStatus: 'Active',
    entryTime: new Date(now - 5.2 * HOUR).toISOString(),
    exitTime: null,
    totalFee: 0,
    createdAt: new Date(now - 6 * HOUR).toISOString(),
  },
  {
    _id: 'booking-4',
    userId: 'user-driver-1',
    userName: 'Aarav Sharma',
    slotId: 'slot-8', // F2-02 Reserved
    vehicleNumber: 'KA02GH3456',
    vehicleType: 'Bike',
    bookingStatus: 'Reserved',
    entryTime: null,
    exitTime: null,
    totalFee: 0,
    createdAt: new Date(now - 1 * HOUR).toISOString(),
  },
  {
    _id: 'booking-5',
    userId: 'user-admin-1',
    userName: 'Priya Admin',
    slotId: 'slot-10', // F2-04 Occupied
    vehicleNumber: 'KA09IJ7890',
    vehicleType: 'Bike',
    bookingStatus: 'Active',
    entryTime: new Date(now - 0.6 * HOUR).toISOString(),
    exitTime: null,
    totalFee: 0,
    createdAt: new Date(now - 1.5 * HOUR).toISOString(),
  },
  {
    _id: 'booking-6',
    userId: 'user-driver-1',
    userName: 'Aarav Sharma',
    slotId: 'slot-1', // F1-01 completed earlier today (revenue)
    vehicleNumber: 'KA01XY1111',
    vehicleType: 'Car',
    bookingStatus: 'Completed',
    entryTime: new Date(now - 8 * HOUR).toISOString(),
    exitTime: new Date(now - 5.3 * HOUR).toISOString(),
    totalFee: 90, // ceil(2.7h)=3 x ₹30
    createdAt: new Date(now - 9 * HOUR).toISOString(),
  },
];

// Fee rule (must match backend): ceil(actual hours) x hourlyRate, min 1 hour.
export function computeFee(entryTime, exitTime, hourlyRate) {
  const ms = new Date(exitTime).getTime() - new Date(entryTime).getTime();
  const hours = Math.max(1, Math.ceil(ms / HOUR));
  return hours * hourlyRate;
}

// Enrich booking with slot info for display (server would populate this).
function enrich(booking) {
  const slot = slots.find((s) => s._id === booking.slotId);
  return {
    ...clone(booking),
    slot: slot ? clone(slot) : null,
  };
}

// ---------------- Auth: POST /api/auth/login | /register ----------------
export async function mockLogin({ email, password }) {
  await delay();
  const user = users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
  if (!user || user.password !== password) {
    const err = new Error('Invalid email or password');
    err.status = 401;
    throw err;
  }
  return { user: publicUser(user), token: `mock-jwt-${user._id}` };
}

export async function mockRegister({ name, email, password }) {
  await delay();
  const exists = users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase());
  if (exists) {
    const err = new Error('An account with this email already exists');
    err.status = 400;
    throw err;
  }
  const user = {
    _id: nextId('user'),
    name: name.trim(),
    email: email.trim().toLowerCase(),
    password,
    role: 'driver', // public registration is always a driver
  };
  users.push(user);
  return { user: publicUser(user), token: `mock-jwt-${user._id}` };
}

// ---------------- Slots: GET/POST/PATCH/DELETE /api/slots ----------------
export async function mockGetSlots({ search = '', vehicleType = '', floor = '', status = '' } = {}) {
  await delay();
  let list = slots;
  if (search) {
    const q = search.toLowerCase();
    list = list.filter((s) => s.slotNumber.toLowerCase().includes(q));
  }
  if (vehicleType) list = list.filter((s) => s.vehicleType === vehicleType);
  if (floor !== '' && floor !== null && floor !== undefined) {
    list = list.filter((s) => s.floor === Number(floor));
  }
  if (status) list = list.filter((s) => s.status === status);
  return clone(list);
}

export async function mockCreateSlot(data) {
  await delay();
  if (slots.some((s) => s.slotNumber === data.slotNumber)) {
    const err = new Error(`Slot number ${data.slotNumber} already exists`);
    err.status = 400;
    throw err;
  }
  const slot = {
    _id: nextId('slot'),
    slotNumber: data.slotNumber,
    floor: Number(data.floor),
    vehicleType: data.vehicleType,
    hourlyRate: Number(data.hourlyRate),
    status: data.status || 'Available',
  };
  slots.push(slot);
  return clone(slot);
}

export async function mockUpdateSlot(id, data) {
  await delay();
  const slot = slots.find((s) => s._id === id);
  if (!slot) {
    const err = new Error('Parking slot not found');
    err.status = 404;
    throw err;
  }
  Object.assign(slot, {
    floor: data.floor !== undefined ? Number(data.floor) : slot.floor,
    vehicleType: data.vehicleType || slot.vehicleType,
    hourlyRate: data.hourlyRate !== undefined ? Number(data.hourlyRate) : slot.hourlyRate,
    status: data.status || slot.status,
  });
  return clone(slot);
}

export async function mockDeleteSlot(id) {
  await delay();
  const before = slots.length;
  slots = slots.filter((s) => s._id !== id);
  if (slots.length === before) {
    const err = new Error('Parking slot not found');
    err.status = 404;
    throw err;
  }
  return { deleted: true };
}

// ---------------- Bookings ----------------
// POST /api/bookings — atomic lock: only an Available slot can be reserved.
export async function mockCreateBooking({ slotId, vehicleNumber, vehicleType }, currentUser) {
  await delay();
  const slot = slots.find((s) => s._id === slotId);
  if (!slot) {
    const err = new Error('Parking slot not found');
    err.status = 404;
    throw err;
  }
  if (slot.status !== 'Available') {
    const err = new Error('This slot is no longer available');
    err.status = 409;
    throw err;
  }
  if (slot.vehicleType !== vehicleType) {
    const err = new Error(`This slot is for ${slot.vehicleType} vehicles only`);
    err.status = 400;
    throw err;
  }
  slot.status = 'Reserved';
  const booking = {
    _id: nextId('booking'),
    userId: currentUser._id,
    userName: currentUser.name,
    slotId: slot._id,
    vehicleNumber: vehicleNumber.trim().toUpperCase(),
    vehicleType,
    bookingStatus: 'Reserved',
    entryTime: null,
    exitTime: null,
    totalFee: 0,
    createdAt: new Date().toISOString(),
  };
  bookings.unshift(booking);
  return enrich(booking);
}

// GET /api/bookings/me — driver sees only their own.
export async function mockGetMyBookings(currentUser) {
  await delay();
  return bookings.filter((b) => b.userId === currentUser._id).map(enrich);
}

// GET /api/bookings — admin sees all.
export async function mockGetAllBookings() {
  await delay();
  return bookings.map(enrich);
}

// PATCH /api/bookings/:id/cancel — only Reserved; slot released consistently.
export async function mockCancelBooking(id, currentUser) {
  await delay();
  const booking = bookings.find((b) => b._id === id);
  if (!booking) {
    const err = new Error('Booking not found');
    err.status = 404;
    throw err;
  }
  if (currentUser.role !== 'admin' && booking.userId !== currentUser._id) {
    const err = new Error('You can only cancel your own bookings');
    err.status = 403;
    throw err;
  }
  if (booking.bookingStatus !== 'Reserved') {
    const err = new Error('Only a Reserved booking can be cancelled');
    err.status = 400;
    throw err;
  }
  booking.bookingStatus = 'Cancelled';
  const slot = slots.find((s) => s._id === booking.slotId);
  if (slot && slot.status === 'Reserved') slot.status = 'Available';
  return enrich(booking);
}

// PATCH /api/bookings/:id/entry (admin) — Reserved -> Active, slot -> Occupied.
export async function mockEntryBooking(id) {
  await delay();
  const booking = bookings.find((b) => b._id === id);
  if (!booking) {
    const err = new Error('Booking not found');
    err.status = 404;
    throw err;
  }
  if (booking.bookingStatus !== 'Reserved') {
    const err = new Error('Vehicle entry is allowed only for Reserved bookings');
    err.status = 400;
    throw err;
  }
  booking.bookingStatus = 'Active';
  booking.entryTime = new Date().toISOString();
  const slot = slots.find((s) => s._id === booking.slotId);
  if (slot) slot.status = 'Occupied';
  return enrich(booking);
}

// PATCH /api/bookings/:id/exit (admin) — Active -> Completed, fee, slot -> Available.
export async function mockExitBooking(id) {
  await delay();
  const booking = bookings.find((b) => b._id === id);
  if (!booking) {
    const err = new Error('Booking not found');
    err.status = 404;
    throw err;
  }
  if (booking.bookingStatus !== 'Active') {
    const err = new Error('Vehicle exit is allowed only for Active bookings');
    err.status = 400;
    throw err;
  }
  const slot = slots.find((s) => s._id === booking.slotId);
  booking.exitTime = new Date().toISOString();
  booking.totalFee = computeFee(booking.entryTime, booking.exitTime, slot ? slot.hourlyRate : 0);
  booking.bookingStatus = 'Completed';
  if (slot) slot.status = 'Available';
  return enrich(booking);
}

// ---------------- Admin stats: GET /api/admin/stats ----------------
export async function mockGetStats() {
  await delay();
  const revenue = bookings
    .filter((b) => b.bookingStatus === 'Completed')
    .reduce((sum, b) => sum + (b.totalFee || 0), 0);
  return {
    totalSlots: slots.length,
    availableSlots: slots.filter((s) => s.status === 'Available').length,
    reservedSlots: slots.filter((s) => s.status === 'Reserved').length,
    occupiedSlots: slots.filter((s) => s.status === 'Occupied').length,
    totalRevenue: revenue,
  };
}
