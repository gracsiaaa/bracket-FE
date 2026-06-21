import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

import api from '../api/client';
import AuthContext from './AuthContext';

const TOKEN_KEY = 'bracket_token';

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const clearAuth = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  }, []);

  const saveAuthentication = useCallback((data) => {
    if (!data?.token || !data?.user) {
      throw new Error(
        'Respons autentikasi dari Laravel tidak lengkap.',
      );
    }

    localStorage.setItem(TOKEN_KEY, data.token);
    setUser(data.user);
  }, []);

  const refreshUser = useCallback(async () => {
    const token = localStorage.getItem(TOKEN_KEY);

    if (!token) {
      setUser(null);
      return null;
    }

    const response = await api.get('/auth/me');

    const currentUser = response.data.user;

    setUser(currentUser);

    return currentUser;
  }, []);

  useEffect(() => {
    let componentActive = true;

    async function initializeAuth() {
      const token = localStorage.getItem(TOKEN_KEY);

      if (!token) {
        if (componentActive) {
          setUser(null);
          setLoading(false);
        }

        return;
      }

      try {
        const response = await api.get('/auth/me');

        if (componentActive) {
          setUser(response.data.user);
        }
      } catch (error) {
        console.error(
          'Token tidak valid atau pengguna tidak ditemukan:',
          error,
        );

        if (componentActive) {
          clearAuth();
        }
      } finally {
        if (componentActive) {
          setLoading(false);
        }
      }
    }

    function handleUnauthorized() {
      if (componentActive) {
        clearAuth();
        setLoading(false);
      }
    }

    initializeAuth();

    window.addEventListener(
      'bracket:unauthorized',
      handleUnauthorized,
    );

    return () => {
      componentActive = false;

      window.removeEventListener(
        'bracket:unauthorized',
        handleUnauthorized,
      );
    };
  }, [clearAuth]);

  const login = useCallback(
    async (credentials) => {
      const response = await api.post(
        '/auth/login',
        credentials,
      );

      saveAuthentication(response.data);

      return response.data;
    },
    [saveAuthentication],
  );

  const register = useCallback(
    async (formData) => {
      const response = await api.post(
        '/auth/register',
        formData,
      );

      saveAuthentication(response.data);

      return response.data;
    },
    [saveAuthentication],
  );

  const logout = useCallback(async () => {
    const token = localStorage.getItem(TOKEN_KEY);

    try {
      if (token) {
        await api.post('/auth/logout');
      }
    } catch (error) {
      console.error(
        'Logout dari server gagal:',
        error,
      );
    } finally {
      clearAuth();
    }
  }, [clearAuth]);

  const value = useMemo(
    () => ({
      user,
      loading,
      login,
      register,
      logout,
      refreshUser,
      isAuthenticated: Boolean(user),
      isSuperAdmin: Boolean(user?.is_superadmin),
    }),
    [
      user,
      loading,
      login,
      register,
      logout,
      refreshUser,
    ],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}