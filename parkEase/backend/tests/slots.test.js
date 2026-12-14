import request from 'supertest';
import { beforeEach, describe, expect, jest, test } from '@jest/globals';

process.env.JWT_SECRET = 'slots-test-secret';
process.env.JWT_EXPIRY = '1d';

jest.unstable_mockModule('../src/models/User.js', () => ({
  default: {
    findById: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
  },
}));

jest.unstable_mockModule('../src/models/ParkingSlot.js', () => ({
  default: {
    find: jest.fn(),
    findById: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
  },
}));

jest.unstable_mockModule('../src/models/Booking.js', () => ({
  default: {
    findOne: jest.fn(),
  },
}));

const { default: app } = await import('../src/app.js');
const { default: User } = await import('../src/models/User.js');
const { default: ParkingSlot } = await import('../src/models/ParkingSlot.js');
const { default: Booking } = await import('../src/models/Booking.js');
const { generateToken } = await import('../src/utils/token.js');

const VALID_SLOT_ID = '64b64c2f4f1a2b3c4d5e6f70';
const DRIVER = { _id: '64b64c2f4f1a2b3c4d5e6f71', name: 'Demo Driver', email: 'driver@test.dev', role: 'driver' };
const ADMIN = { _id: '64b64c2f4f1a2b3c4d5e6f72', name: 'Demo Admin', email: 'admin@test.dev', role: 'admin' };

let currentUser;
let slotsFindResult;
let slotByIdResult;
let duplicateSlot;
let activeBookingResult;

function makeSlotDoc(overrides = {}) {
  const doc = {
    _id: VALID_SLOT_ID,
    slotNumber: 'F1-01',
    floor: 1,
    vehicleType: 'Car',
    hourlyRate: 30,
    status: 'Available',
    ...overrides,
  };
  doc.save = jest.fn(async () => doc);
  doc.deleteOne = jest.fn(async () => ({ deletedCount: 1 }));
  return doc;
}

function signInAs(user) {
  currentUser = user;
  return `Bearer ${generateToken(user)}`;
}

beforeEach(() => {
  jest.clearAllMocks();

  currentUser = null;
  slotsFindResult = [];
  slotByIdResult = null;
  duplicateSlot = null;
  activeBookingResult = null;

  User.findById.mockImplementation(() => ({
    select: jest.fn(async () => currentUser),
  }));
  ParkingSlot.find.mockImplementation(() => ({
    sort: jest.fn(async () => slotsFindResult),
  }));
  ParkingSlot.findById.mockImplementation(async () => slotByIdResult);
  ParkingSlot.findOne.mockImplementation(async () => duplicateSlot);
  ParkingSlot.create.mockImplementation(async (data) => ({ _id: VALID_SLOT_ID, ...data }));
  Booking.findOne.mockImplementation(async () => activeBookingResult);
});

describe('Parking Slot APIs (mocked models, no real DB writes)', () => {
  test('rejects unauthenticated GET /api/slots with 401', async () => {
    const res = await request(app).get('/api/slots');

    expect(res.status).toBe(401);
    expect(res.body).toEqual(expect.objectContaining({ success: false }));
    expect(res.body.message).toContain('Authentication required');
    expect(ParkingSlot.find).not.toHaveBeenCalled();
  });

  test('allows a driver to list slots with validated filters', async () => {
    const auth = signInAs(DRIVER);
    slotsFindResult = [makeSlotDoc()];

    const res = await request(app)
      .get('/api/slots?vehicleType=Car&status=Available&floor=1')
      .set('Authorization', auth);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.count).toBe(1);
    expect(res.body.data[0]).toEqual(expect.objectContaining({ slotNumber: 'F1-01', vehicleType: 'Car' }));
    expect(ParkingSlot.find).toHaveBeenCalledWith({ vehicleType: 'Car', status: 'Available', floor: 1 });
  });

  test('rejects invalid slot query filters with 400', async () => {
    const auth = signInAs(DRIVER);

    const res = await request(app)
      .get('/api/slots?vehicleType=Truck')
      .set('Authorization', auth);

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(ParkingSlot.find).not.toHaveBeenCalled();
  });

  test('rejects an invalid slot id with 400', async () => {
    const auth = signInAs(DRIVER);

    const res = await request(app)
      .get('/api/slots/not-a-valid-id')
      .set('Authorization', auth);

    expect(res.status).toBe(400);
    expect(ParkingSlot.findById).not.toHaveBeenCalled();
  });

  test('returns 404 for a valid but missing slot id', async () => {
    const auth = signInAs(DRIVER);
    slotByIdResult = null;

    const res = await request(app)
      .get(`/api/slots/${VALID_SLOT_ID}`)
      .set('Authorization', auth);

    expect(res.status).toBe(404);
    expect(res.body.message).toContain('Parking slot not found');
  });

  test('forbids drivers from creating, updating, and deleting slots', async () => {
    const auth = signInAs(DRIVER);

    const createRes = await request(app)
      .post('/api/slots')
      .set('Authorization', auth)
      .send({ slotNumber: 'F9-99', floor: 9, vehicleType: 'Car', hourlyRate: 50 });
    expect(createRes.status).toBe(403);

    const patchRes = await request(app)
      .patch(`/api/slots/${VALID_SLOT_ID}`)
      .set('Authorization', auth)
      .send({ hourlyRate: 45 });
    expect(patchRes.status).toBe(403);

    const deleteRes = await request(app)
      .delete(`/api/slots/${VALID_SLOT_ID}`)
      .set('Authorization', auth);
    expect(deleteRes.status).toBe(403);
  });

  test('validates admin create payloads with 400', async () => {
    const auth = signInAs(ADMIN);

    const res = await request(app)
      .post('/api/slots')
      .set('Authorization', auth)
      .send({ slotNumber: '', floor: 0, vehicleType: 'Truck', hourlyRate: -5 });

    expect(res.status).toBe(400);
    expect(ParkingSlot.create).not.toHaveBeenCalled();
  });

  test('returns 409 for a duplicate slotNumber on create', async () => {
    const auth = signInAs(ADMIN);
    duplicateSlot = makeSlotDoc();

    const res = await request(app)
      .post('/api/slots')
      .set('Authorization', auth)
      .send({ slotNumber: 'F1-01', floor: 1, vehicleType: 'Car', hourlyRate: 30 });

    expect(res.status).toBe(409);
    expect(res.body.message).toContain('already exists');
    expect(ParkingSlot.create).not.toHaveBeenCalled();
  });

  test('admin create forces status Available even if another status is submitted', async () => {
    const auth = signInAs(ADMIN);
    duplicateSlot = null;

    const res = await request(app)
      .post('/api/slots')
      .set('Authorization', auth)
      .send({ slotNumber: 'F9-99', floor: 9, vehicleType: 'Bike', hourlyRate: 10, status: 'Occupied' });

    expect(res.status).toBe(201);
    expect(ParkingSlot.create).toHaveBeenCalledWith(expect.objectContaining({
      slotNumber: 'F9-99',
      floor: 9,
      vehicleType: 'Bike',
      hourlyRate: 10,
      status: 'Available',
    }));
    expect(res.body.data.status).toBe('Available');
  });

  test('admin PATCH updates allowed fields and ignores direct status changes', async () => {
    const auth = signInAs(ADMIN);
    const slot = makeSlotDoc({ status: 'Reserved', hourlyRate: 30 });
    slotByIdResult = slot;

    const res = await request(app)
      .patch(`/api/slots/${VALID_SLOT_ID}`)
      .set('Authorization', auth)
      .send({ hourlyRate: 45, status: 'Available' });

    expect(res.status).toBe(200);
    expect(slot.hourlyRate).toBe(45);
    expect(slot.status).toBe('Reserved');
    expect(slot.save).toHaveBeenCalledTimes(1);
    expect(res.body.data).toEqual(expect.objectContaining({ hourlyRate: 45, status: 'Reserved' }));
  });

  test('admin PATCH returns 404 for a missing slot', async () => {
    const auth = signInAs(ADMIN);
    slotByIdResult = null;

    const res = await request(app)
      .patch(`/api/slots/${VALID_SLOT_ID}`)
      .set('Authorization', auth)
      .send({ hourlyRate: 45 });

    expect(res.status).toBe(404);
  });

  test('admin DELETE is blocked by a Reserved/Active booking with 409', async () => {
    const auth = signInAs(ADMIN);
    const slot = makeSlotDoc({ status: 'Reserved' });
    slotByIdResult = slot;
    activeBookingResult = { _id: 'booking-1', bookingStatus: 'Reserved' };

    const res = await request(app)
      .delete(`/api/slots/${VALID_SLOT_ID}`)
      .set('Authorization', auth);

    expect(res.status).toBe(409);
    expect(res.body.message).toContain('reserved or active booking');
    expect(Booking.findOne).toHaveBeenCalledWith({
      slotId: VALID_SLOT_ID,
      bookingStatus: { $in: ['Reserved', 'Active'] },
    });
    expect(slot.deleteOne).not.toHaveBeenCalled();
  });

  test('admin DELETE succeeds when no Reserved/Active booking exists (mocked path)', async () => {
    const auth = signInAs(ADMIN);
    const slot = makeSlotDoc();
    slotByIdResult = slot;
    activeBookingResult = null;

    const res = await request(app)
      .delete(`/api/slots/${VALID_SLOT_ID}`)
      .set('Authorization', auth);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(slot.deleteOne).toHaveBeenCalledTimes(1);
  });
});
