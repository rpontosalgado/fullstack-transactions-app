import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import apiClient from '../api/client';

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

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const stored = getStoredAuth();
  const [user, setUser] = useState<User | null>(stored?.user ?? null);
  const [token, setToken] = useState<string | null>(stored?.token ?? null);
  const tokenRef = useRef(token);

  const logout = useRef(() => {
    clearStoredAuth();
    tokenRef.current = null;
    setToken(null);
    setUser(null);
  });

  useEffect(() => {
    const requestId = apiClient.interceptors.request.use((config) => {
      if (tokenRef.current) {
        config.headers.Authorization = `Bearer ${tokenRef.current}`;
      }
      return config;
    });

    const responseId = apiClient.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401 && tokenRef.current) {
          logout.current();
        }
        return Promise.reject(error);
      },
    );

    return () => {
      apiClient.interceptors.request.eject(requestId);
      apiClient.interceptors.response.eject(responseId);
    };
  }, []);

  async function login(email: string, password: string) {
    const { data } = await apiClient.post('/auth/login', { email, password });
    tokenRef.current = data.token;
    setToken(data.token);
    setUser(data.user);
    setStoredAuth(data.token, data.user);
  }

  async function register(name: string, email: string, cpf: string, password: string) {
    const { data } = await apiClient.post('/auth/register', { name, email, cpf, password });
    tokenRef.current = data.token;
    setToken(data.token);
    setUser(data.user);
    setStoredAuth(data.token, data.user);
  }

  function handleLogout() {
    logout.current();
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