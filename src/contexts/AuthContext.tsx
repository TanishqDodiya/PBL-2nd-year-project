import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Session, UserRole } from '@/lib/types';
import { getSession, setSession as storeSession, clearSession, getFarmers, getFactories } from '@/lib/storage';
import { useNavigate } from 'react-router-dom';

interface AuthContextValue {
  session: Session | null;
  login: (role: UserRole, mobile: string, password: string) => string | null;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSessionState] = useState<Session | null>(getSession);
  const navigate = useNavigate();

  useEffect(() => {
    const s = getSession();
    if (s) setSessionState(s);
  }, []);

  const login = (role: UserRole, mobile: string, password: string): string | null => {
    if (role === 'admin') {
      if (mobile === 'admin@krishisaarthi.in' && password === 'Admin@1234') {
        const s: Session = { role: 'admin', id: 'admin', name: 'Admin' };
        storeSession(s);
        setSessionState(s);
        return null;
      }
      return 'Invalid admin credentials';
    }
    if (role === 'farmer') {
      const farmer = getFarmers().find(f => f.mobile === mobile && f.password === password);
      if (!farmer) return 'Invalid mobile or password';
      if (farmer.status === 'suspended') return 'Account suspended. Contact admin.';
      const s: Session = { role: 'farmer', id: farmer.id, name: farmer.fullName };
      storeSession(s);
      setSessionState(s);
      return null;
    }
    if (role === 'factory') {
      const factory = getFactories().find(f => f.mobile === mobile && f.password === password);
      if (!factory) return 'Invalid mobile or password';
      if (factory.status === 'suspended') return 'Account suspended. Contact admin.';
      const s: Session = { role: 'factory', id: factory.id, name: factory.companyName };
      storeSession(s);
      setSessionState(s);
      return null;
    }
    return 'Unknown role';
  };

  const logout = () => {
    clearSession();
    setSessionState(null);
    navigate('/login');
  };

  return (
    <AuthContext.Provider value={{ session, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
