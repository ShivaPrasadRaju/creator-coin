import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { apiFetch } from '../utils/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('cc_token'));
  const [loading, setLoading] = useState(true);

  const isAuthenticated = Boolean(token);

  // ── Load user on mount if token exists ────────────────────────────
  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    apiFetch('/auth/me')
      .then((data) => setUser(data.user))
      .catch(() => {
        // Token invalid — clear it
        localStorage.removeItem('cc_token');
        setToken(null);
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, [token]);

  // ── Login ──────────────────────────────────────────────────────────
  const login = useCallback(async (email, password) => {
    const data = await apiFetch('/auth/login', {
      method: 'POST',
      body: { email, password },
    });
    localStorage.setItem('cc_token', data.token);
    setToken(data.token);
    setUser(data.user);
    return data;
  }, []);

  // ── Signup ─────────────────────────────────────────────────────────
  const signup = useCallback(async (email, password) => {
    const data = await apiFetch('/auth/signup', {
      method: 'POST',
      body: { email, password },
    });
    localStorage.setItem('cc_token', data.token);
    setToken(data.token);
    setUser(data.user);
    return data;
  }, []);

  // ── Logout ─────────────────────────────────────────────────────────
  const logout = useCallback(() => {
    localStorage.removeItem('cc_token');
    setToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, isAuthenticated, loading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
