import { createContext, useContext, useState, type ReactNode } from 'react';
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

  apiClient.interceptors.request.use((config) => {
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  async function login(email: string, password: string) {
    const { data } = await apiClient.post('/auth/login', { email, password });
    setToken(data.token);
    const payload = JSON.parse(atob(data.token.split('.')[1]));
    setUser({ id: payload.id, email: payload.email, role: payload.role });
  }

  async function register(name: string, email: string, cpf: string, password: string) {
    const { data } = await apiClient.post('/auth/register', { name, email, cpf, password });
    setToken(data.token);
    const payload = JSON.parse(atob(data.token.split('.')[1]));
    setUser({ id: payload.id, email: payload.email, role: payload.role });
  }

  function logout() {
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
