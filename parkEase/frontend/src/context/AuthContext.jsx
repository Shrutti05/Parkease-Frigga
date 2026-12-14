import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { login as apiLogin, register as apiRegister } from '../api/authApi.js';

const AuthContext = createContext(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within <AuthProvider>');
  return ctx;
}

function readStored(key) {
  try {
    const raw = sessionStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => readStored('parkease_user'));
  const [token, setToken] = useState(() => sessionStorage.getItem('parkease_token'));

  useEffect(() => {
    if (token) sessionStorage.setItem('parkease_token', token);
    else sessionStorage.removeItem('parkease_token');
  }, [token]);

  useEffect(() => {
    if (user) sessionStorage.setItem('parkease_user', JSON.stringify(user));
    else sessionStorage.removeItem('parkease_user');
  }, [user]);

  const applySession = useCallback((data) => {
    setUser(data.user);
    setToken(data.token);
    return data.user;
  }, []);

  const login = useCallback(
    async (email, password) => applySession(await apiLogin({ email, password })),
    [applySession]
  );

  // Public registration always creates a driver (enforced by the API too).
  const register = useCallback(
    async (name, email, password) =>
      applySession(await apiRegister({ name, email, password })),
    [applySession]
  );

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
  }, []);

  const value = {
    user,
    token,
    isAuthenticated: Boolean(token && user),
    isAdmin: user?.role === 'admin',
    isDriver: user?.role === 'driver',
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
