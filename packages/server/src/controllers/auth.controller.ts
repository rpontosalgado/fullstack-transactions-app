import { Request, Response, NextFunction } from 'express';
import { registerSchema, loginSchema } from '../validators/schemas';
import * as authService from '../services/auth.service';

export async function register(req: Request, res: Response, next: NextFunction) {
  try {
    const input = registerSchema.parse(req.body);
    const result = await authService.register(input.name, input.email, input.cpf, input.password);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const input = loginSchema.parse(req.body);
    const result = await authService.login(input.email, input.password);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}
