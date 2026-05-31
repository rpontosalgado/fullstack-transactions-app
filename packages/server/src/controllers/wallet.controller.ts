import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/AppError';
import * as walletService from '../services/wallet.service';

export async function balance(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      throw new AppError(401, 'Authentication required');
    }
    const balance = await walletService.getBalance(req.user.id);
    res.json({ balance });
  } catch (error) {
    next(error);
  }
}
