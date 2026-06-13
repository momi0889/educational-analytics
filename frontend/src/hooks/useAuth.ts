'use client';
import { useState, useEffect, useCallback } from 'react';
import { User } from '@/types';
import { getStoredUser, getToken, setAuth, clearAuth } from '@/lib/auth';
import { authAPI } from '@/lib/api';

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = getStoredUser();
    const token = getToken();
    if (storedUser && token) setUser(storedUser);
    setLoading(false);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const res = await authAPI.login(email, password);
    const { token, user: userData } = res.data;
    setAuth(token, userData);
    setUser(userData);
    return userData;
  }, []);

  const logout = useCallback(() => {
    clearAuth();
    setUser(null);
    // Full page reload to ensure CSS/JS chunks re-load cleanly for the login page
    window.location.href = '/';
  }, []);

  return { user, loading, login, logout, isAuthenticated: !!user };
};
