import axiosInstance from './axiosInstance.js';
import { mockLogin, mockRegister } from './mock.js';

// Mock until backend routes exist. Turn OFF with VITE_USE_MOCK=false.
export const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';

// POST /api/auth/register — always creates a driver (role is forced server-side).
export async function register(payload) {
  if (USE_MOCK) return mockRegister(payload);
  const { data } = await axiosInstance.post('/auth/register', payload);
  return data;
}

// POST /api/auth/login
export async function login(payload) {
  if (USE_MOCK) return mockLogin(payload);
  const { data } = await axiosInstance.post('/auth/login', payload);
  return data;
}
