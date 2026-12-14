import axiosInstance from './axiosInstance.js';
import { USE_MOCK } from './authApi.js';
import { mockGetStats } from './mock.js';

// GET /api/admin/stats (admin) — total/available/reserved/occupied + completed revenue.
export async function getStats() {
  if (USE_MOCK) return mockGetStats();
  const { data } = await axiosInstance.get('/admin/stats');
  return data;
}
