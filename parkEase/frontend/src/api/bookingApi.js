import axiosInstance from './axiosInstance.js';
import { USE_MOCK } from './authApi.js';
import {
  mockCreateBooking,
  mockGetMyBookings,
  mockGetAllBookings,
  mockCancelBooking,
  mockEntryBooking,
  mockExitBooking,
} from './mock.js';

function mockUser() {
  try {
    return JSON.parse(sessionStorage.getItem('parkease_user') || '{}');
  } catch {
    return {};
  }
}

// The screens expect slot details under "slot"
function toBooking(booking) {
  return { ...booking, slot: booking.slotId, slotId: booking.slotId?._id };
}

export async function createBooking(payload) {
  if (USE_MOCK) return mockCreateBooking(payload, mockUser());
  const { data } = await axiosInstance.post('/bookings', payload);
  return toBooking(data.data);
}

export async function getMyBookings() {
  if (USE_MOCK) return mockGetMyBookings(mockUser());
  const { data } = await axiosInstance.get('/bookings/me');
  return data.data.map(toBooking);
}

export async function cancelBooking(id) {
  if (USE_MOCK) return mockCancelBooking(id, mockUser());
  const { data } = await axiosInstance.patch(`/bookings/${id}/cancel`);
  return toBooking(data.data);
}

// Admin functions: the backend for these is not built yet
export async function getAllBookings() {
  if (USE_MOCK) return mockGetAllBookings();
  const { data } = await axiosInstance.get('/bookings');
  return data.data;
}

export async function entryBooking(id) {
  if (USE_MOCK) return mockEntryBooking(id);
  const { data } = await axiosInstance.patch(`/bookings/${id}/entry`);
  return data.data;
}

export async function exitBooking(id) {
  if (USE_MOCK) return mockExitBooking(id);
  const { data } = await axiosInstance.patch(`/bookings/${id}/exit`);
  return data.data;
}