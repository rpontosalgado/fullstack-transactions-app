import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import apiClient, { setAuthToken } from '../api/client';

interface User {
  id: string;
  email: string;
  role: 'admin' | 'user';
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, cpf: string, password: string) => Promise<void>;
  logout: () => void;
}

const STORAGE_KEY = 'auth';

function getStoredAuth(): { token: string; user: User } | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as { token: string; user: User };
  } catch {
    return null;
  }
}

function setStoredAuth(token: string, user: User) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ token, user }));
}

function clearStoredAuth() {
  localStorage.removeItem(STORAGE_KEY);
}

const stored = getStoredAuth();
if (stored?.token) {
  setAuthToken(stored.token);
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(stored?.user ?? null);
  const [token, setToken] = useState<string | null>(stored?.token ?? null);

  function handleLogout() {
    clearStoredAuth();
    setAuthToken(null);
    setToken(null);
    setUser(null);
  }

  useEffect(() => {
    function onAuth401() {
      handleLogout();
    }
    window.addEventListener('auth:401', onAuth401);
    return () => window.removeEventListener('auth:401', onAuth401);
  }, []);

  useEffect(() => {
    setAuthToken(token);
  }, [token]);

  async function login(email: string, password: string) {
    const { data } = await apiClient.post('/auth/login', { email, password });
    setAuthToken(data.token);
    setToken(data.token);
    setUser(data.user);
    setStoredAuth(data.token, data.user);
  }

  async function register(name: string, email: string, cpf: string, password: string) {
    const { data } = await apiClient.post('/auth/register', { name, email, cpf, password });
    setAuthToken(data.token);
    setToken(data.token);
    setUser(data.user);
    setStoredAuth(data.token, data.user);
  }

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout: handleLogout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}