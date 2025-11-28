import React, { createContext, useState, useEffect, useContext } from 'react';
import { auth } from '../api/auth';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      if (typeof window === 'undefined') {
        setLoading(false);
        return;
      }

      // Sadece localStorage'dan token kontrol et
      const storedToken = localStorage.getItem('token');

      if (storedToken) {
        try {
          const response = await auth.me();
          let userData = null;
          if (response && response.data && response.data.user) {
            userData = response.data.user;
          } else if (response && response.user) {
            userData = response.user;
          } else if (response && response.data) {
            userData = response.data;
          } else if (response) {
            userData = response;
          }
          if (userData) {
            setUser(userData);
            setToken(storedToken);
          } else {
            // Token geçersiz, temizle
            localStorage.removeItem('token');
            setToken(null);
            setUser(null);
          }
        } catch (error) {
          // Token geçersiz, temizle
          console.log('Stored token geçersiz:', error.message);
          localStorage.removeItem('token');
          setToken(null);
          setUser(null);
        }
      }

      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email, password) => {
    try {
      const response = await auth.login(email, password);

      let newToken = null;
      let userData = null;

      if (response) {
        if (response.data && response.data.accessToken) {
          newToken = response.data.accessToken;
        } else if (response.data && response.data.token) {
          newToken = response.data.token;
        } else if (response.accessToken) {
          newToken = response.accessToken;
        } else if (response.token) {
          newToken = response.token;
        }

        if (response.data && response.data.user) {
          userData = response.data.user;
        } else if (response.user) {
          userData = response.user;
        } else if (response.data) {
          userData = response.data;
        }
      }

      if (!newToken) {
        console.error('Login response:', response);
        throw new Error('Token alınamadı. API yanıt formatı beklenmedik.');
      }

      if (typeof window !== 'undefined') {
        localStorage.setItem('token', newToken);
      }
      setToken(newToken);
      setUser(userData);

      return { success: true };
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, error: error.message || 'Giriş başarısız' };
    }
  };

  const register = async (name, email, password) => {
    try {
      const response = await auth.register(name, email, password);

      if (response && response.success) {
        return { success: true, message: 'Kayıt başarılı! Lütfen giriş yapın.' };
      }

      throw new Error('Kayıt başarısız');
    } catch (error) {
      // API'den gelen detaylı hata mesajlarını göster
      let errorMessage = error.message || 'Kayıt başarısız';
      
      if (error.response && error.response.details && Array.isArray(error.response.details)) {
        // Detaylı validasyon hatalarını birleştir
        const detailMessages = error.response.details.map(detail => {
          const field = detail.field || '';
          const message = detail.message || '';
          return `${field ? field + ': ' : ''}${message}`;
        }).join(' ');
        
        if (detailMessages) {
          errorMessage = detailMessages;
        }
      }
      
      return { success: false, error: errorMessage };
    }
  };

  const logout = async () => {
    await auth.logout();
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
  };

  const value = {
    user,
    token,
    loading,
    login,
    register,
    logout,
    isAuthenticated: !!token,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
