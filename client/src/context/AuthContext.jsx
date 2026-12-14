import { createContext, useContext, useEffect, useState } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('quizify_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('quizify_token'));
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('quizify_token')));

  useEffect(() => {
    const syncUser = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await authAPI.me();
        setUser(res.data.user);
        localStorage.setItem('quizify_user', JSON.stringify(res.data.user));
      } catch {
        localStorage.removeItem('quizify_token');
        localStorage.removeItem('quizify_user');
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    syncUser();
  }, [token]);

  const saveSession = (newToken, newUser) => {
    localStorage.setItem('quizify_token', newToken);
    localStorage.setItem('quizify_user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  };

  const login = async (credentials) => {
    const res = await authAPI.login(credentials);
    saveSession(res.data.token, res.data.user);
    return res.data.user;
  };

  const register = async (payload) => {
    const res = await authAPI.register(payload);
    saveSession(res.data.token, res.data.user);
    return res.data.user;
  };

  const logout = () => {
    localStorage.removeItem('quizify_token');
    localStorage.removeItem('quizify_user');
    setToken(null);
    setUser(null);
  };

  const getDashboardPath = (roleOverride) => {
    const role = roleOverride || user?.role;
    if (role === 'admin') return '/admin/dashboard';
    if (role === 'host') return '/host/dashboard';
    return '/student/dashboard';
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(user && token),
        login,
        register,
        logout,
        getDashboardPath,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
