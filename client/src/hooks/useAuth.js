import { useCallback, useEffect, useState } from 'react';
import {
  authApi,
  getAuthToken,
  setAuthToken,
  setUnauthorizedHandler
} from '../api/ticketApi';

export function useAuth() {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);

  const logout = useCallback(() => {
    setAuthToken('');
    setUser(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(logout);
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  useEffect(() => {
    const token = getAuthToken();
    if (!token) {
      setInitializing(false);
      return;
    }

    let cancelled = false;
    authApi
      .me()
      .then((res) => {
        if (!cancelled) setUser(res.data);
      })
      .catch(() => {
        if (!cancelled) {
          setAuthToken('');
          setUser(null);
        }
      })
      .finally(() => {
        if (!cancelled) setInitializing(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const login = async (credentials) => {
    const res = await authApi.login(credentials);
    setAuthToken(res.data.token);
    setUser(res.data.user);
    return res.data.user;
  };

  const signup = async (payload) => {
    const res = await authApi.signup(payload);
    setAuthToken(res.data.token);
    setUser(res.data.user);
    return res.data.user;
  };

  return {
    user,
    initializing,
    isAdmin: user?.role === 'admin',
    login,
    signup,
    logout
  };
}
