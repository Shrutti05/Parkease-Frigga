import axios from 'axios';

// Real API base. In dev, Vite proxies /api -> http://localhost:5000 (see vite.config.js),
// so this works with no env vars. Set VITE_API_URL to override (e.g. deployed backend).
const baseURL = import.meta.env.VITE_API_URL || '/api';

const axiosInstance = axios.create({ baseURL });

// Attach the JWT (Authorization: Bearer <token>) when one is stored.
// Token is held in memory by AuthContext; we also mirror it to sessionStorage
// on login so this interceptor can read it without a circular import.
axiosInstance.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('parkease_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default axiosInstance;
