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

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const tokenRef = useRef(token);

  useEffect(() => {
    const id = apiClient.interceptors.request.use((config) => {
      if (tokenRef.current) {
        config.headers.Authorization = `Bearer ${tokenRef.current}`;
      }
      return config;
    });
    return () => apiClient.interceptors.request.eject(id);
  }, []);

  async function login(email: string, password: string) {
    const { data } = await apiClient.post('/auth/login', { email, password });
    tokenRef.current = data.token;
    setToken(data.token);
    setUser(data.user);
  }

  async function register(name: string, email: string, cpf: string, password: string) {
    const { data } = await apiClient.post('/auth/register', { name, email, cpf, password });
    tokenRef.current = data.token;
    setToken(data.token);
    setUser(data.user);
  }

  function logout() {
    tokenRef.current = null;
    setToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout }}>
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
