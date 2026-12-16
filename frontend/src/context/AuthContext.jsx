import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [freelancerProfile, setFreelancerProfile] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('skillbridge_token') || null);
  const [loading, setLoading] = useState(true);

  // Load current user profile on app start if token exists
  useEffect(() => {
    const loadUser = async () => {
      const storedToken = localStorage.getItem('skillbridge_token');
      if (storedToken) {
        try {
          const res = await api.get('/auth/me');
          if (res.data.success) {
            setUser(res.data.user);
            setFreelancerProfile(res.data.freelancerProfile || null);
          }
        } catch (err) {
          console.warn('Failed to load active session:', err.message);
          localStorage.removeItem('skillbridge_token');
          localStorage.removeItem('skillbridge_user');
          setUser(null);
          setToken(null);
        }
      }
      setLoading(false);
    };

    loadUser();
  }, []);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    if (res.data.success) {
      const { token: receivedToken, user: receivedUser } = res.data;
      localStorage.setItem('skillbridge_token', receivedToken);
      localStorage.setItem('skillbridge_user', JSON.stringify(receivedUser));
      setToken(receivedToken);
      setUser(receivedUser);

      // Fetch full me payload including freelancerProfile if freelancer
      try {
        const meRes = await api.get('/auth/me');
        if (meRes.data.freelancerProfile) {
          setFreelancerProfile(meRes.data.freelancerProfile);
        }
      } catch (e) {}

      return res.data;
    }
  };

  const register = async (formData) => {
    const res = await api.post('/auth/register', formData);
    if (res.data.success) {
      const { token: receivedToken, user: receivedUser } = res.data;
      localStorage.setItem('skillbridge_token', receivedToken);
      localStorage.setItem('skillbridge_user', JSON.stringify(receivedUser));
      setToken(receivedToken);
      setUser(receivedUser);
      return res.data;
    }
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (e) {}
    localStorage.removeItem('skillbridge_token');
    localStorage.removeItem('skillbridge_user');
    setUser(null);
    setFreelancerProfile(null);
    setToken(null);
  };

  const updateUserProfile = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('skillbridge_user', JSON.stringify(updatedUser));
  };

  const refreshFreelancerProfile = async () => {
    if (user?.role === 'freelancer') {
      try {
        const res = await api.get('/auth/me');
        if (res.data.freelancerProfile) {
          setFreelancerProfile(res.data.freelancerProfile);
        }
      } catch (e) {}
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        freelancerProfile,
        token,
        loading,
        isAuthenticated: !!user,
        role: user?.role,
        login,
        register,
        logout,
        updateUserProfile,
        refreshFreelancerProfile
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
