import axiosInstance from './axiosInstance.js';
import { USE_MOCK } from './authApi.js';
import { mockGetSlots, mockCreateSlot, mockUpdateSlot, mockDeleteSlot } from './mock.js';

// The backend sends { success, count, data }. The screens need only "data".

export async function getSlots(filters = {}) {
  if (USE_MOCK) return mockGetSlots(filters);

  // Send only the filters that have a real value
  const params = Object.fromEntries(
    Object.entries(filters).filter(([, value]) => value && value !== 'All' && value !== 'all')
  );

  const { data } = await axiosInstance.get('/slots', { params });
  return data.data;
}

export async function createSlot(payload) {
  if (USE_MOCK) return mockCreateSlot(payload);
  const { data } = await axiosInstance.post('/slots', payload);
  return data.data;
}

export async function updateSlot(id, payload) {
  if (USE_MOCK) return mockUpdateSlot(id, payload);
  const { data } = await axiosInstance.patch(`/slots/${id}`, payload);
  return data.data;
}

export async function deleteSlot(id) {
  if (USE_MOCK) return mockDeleteSlot(id);
  const { data } = await axiosInstance.delete(`/slots/${id}`);
  return data;
}