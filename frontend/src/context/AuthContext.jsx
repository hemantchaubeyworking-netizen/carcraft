import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(authService.getCurrentUser());
  const [token, setToken] = useState(localStorage.getItem('carcraft_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem('carcraft_token');
      if (storedToken) {
        try {
          const profile = await authService.getProfile();
          setUser(profile);
        } catch (err) {
          console.warn("Session expired or profile fetch failed:", err);
          authService.logout();
          setUser(null);
          setToken(null);
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email, password) => {
    const data = await authService.login(email, password);
    setUser(data.user);
    setToken(data.tokens.access);
    return data;
  };

  const register = async (formData) => {
    const data = await authService.register(formData);
    setUser(data.user);
    setToken(data.tokens.access);
    return data;
  };

  const logout = () => {
    authService.logout();
    setUser(null);
    setToken(null);
  };

  const refreshProfile = async () => {
    try {
      const updated = await authService.getProfile();
      setUser(updated);
    } catch (e) {
      console.error(e);
    }
  };

  const roleUpper = (user?.role || '').toUpperCase();
  const isAdmin = Boolean(
    user && (
      roleUpper === 'ADMIN' ||
      roleUpper === 'DEALER' ||
      roleUpper === 'ADMIN_DEALER' ||
      user.is_admin === true ||
      user.is_staff === true ||
      user.is_superuser === true
    )
  );

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, refreshProfile, isAdmin }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
