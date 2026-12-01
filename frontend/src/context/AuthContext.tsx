import React, { createContext, useContext, useState, useEffect } from 'react';

export interface IUser {
  _id?: string;
  name: string;
  email: string;
  role: 'student' | 'admin';
  xp: number;
  level: number;
  streak: number;
  badges: Array<{ id: string; name: string; icon: string; date: string }>;
  certificates: Array<{ id: string; language: string; date: string; verifyCode: string }>;
  roadmaps: Array<{ language: string; progress: number; currentStep: number }>;
}

interface AuthContextType {
  user: IUser | null;
  token: string | null;
  loading: boolean;
  loginUser: (token: string, userData: IUser) => void;
  logoutUser: () => void;
  updateUserStats: (xpGained: number, language?: string, stepIndex?: number) => Promise<void>;
  addCertificate: (language: string) => Promise<IUser | null>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<IUser | null>(null);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('codeverse_token'));
  const [loading, setLoading] = useState<boolean>(true);

  const fetchProfile = async (authToken: string) => {
    try {
      const res = await fetch('/api/auth/profile', {
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
      } else {
        // Token expired/invalid
        logoutUser();
      }
    } catch (e) {
      console.error('Error fetching profile', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchProfile(token);
    } else {
      setLoading(false);
    }
  }, [token]);

  const loginUser = (userToken: string, userData: IUser) => {
    localStorage.setItem('codeverse_token', userToken);
    setToken(userToken);
    setUser(userData);
  };

  const logoutUser = () => {
    localStorage.removeItem('codeverse_token');
    setToken(null);
    setUser(null);
  };

  const refreshProfile = async () => {
    if (token) {
      await fetchProfile(token);
    }
  };

  const updateUserStats = async (xpGained: number, language?: string, stepIndex?: number) => {
    if (!token) return;
    try {
      const res = await fetch('/api/user/progress', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ xpGained, language, stepIndex })
      });
      if (res.ok) {
        const updatedUser = await res.json();
        setUser(updatedUser);
      }
    } catch (e) {
      console.error('Failed to update user stats:', e);
    }
  };

  const addCertificate = async (language: string): Promise<IUser | null> => {
    if (!token) return null;
    try {
      const res = await fetch('/api/user/certificate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ language })
      });
      if (res.ok) {
        const updatedUser = await res.json();
        setUser(updatedUser);
        return updatedUser;
      } else {
        const errData = await res.json();
        alert(errData.error || 'Failed to issue certificate');
      }
    } catch (e) {
      console.error('Failed to request certificate:', e);
    }
    return null;
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, loginUser, logoutUser, updateUserStats, addCertificate, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
