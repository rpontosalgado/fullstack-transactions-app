import bcryptjs from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/User';
import { env } from '../config/env';
import { AppError } from '../utils/AppError';

interface AuthResult {
  user: { id: string; name: string; email: string; role: 'admin' | 'user' };
  token: string;
}

function generateToken(user: User): string {
  return jwt.sign({ id: user.id, email: user.email, role: user.role }, env.jwt.secret, {
    expiresIn: env.jwt.expiresIn,
  } as jwt.SignOptions);
}

export async function register(name: string, email: string, cpf: string, password: string): Promise<AuthResult> {
  const existingUser = await User.findOne({ where: { email } });
  if (existingUser) {
    throw new AppError(409, 'Email already in use');
  }

  const existingCPF = await User.findOne({ where: { cpf } });
  if (existingCPF) {
    throw new AppError(409, 'CPF already in use');
  }

  const hashedPassword = await bcryptjs.hash(password, 10);

  const user = await User.create({
    name,
    email,
    cpf,
    password: hashedPassword,
    role: 'user',
  });

  const token = generateToken(user);

  return { user: { id: user.id, name: user.name, email: user.email, role: user.role }, token };
}

export async function login(email: string, password: string): Promise<AuthResult> {
  const user = await User.findOne({ where: { email } });
  if (!user) {
    throw new AppError(401, 'Invalid credentials');
  }

  const isPasswordValid = await bcryptjs.compare(password, user.password);
  if (!isPasswordValid) {
    throw new AppError(401, 'Invalid credentials');
  }

  const token = generateToken(user);

  return { user: { id: user.id, name: user.name, email: user.email, role: user.role }, token };
}
