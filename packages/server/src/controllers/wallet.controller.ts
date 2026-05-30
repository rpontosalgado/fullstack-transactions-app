import { Request, Response, NextFunction } from 'express';
import * as walletService from '../services/wallet.service';

export async function balance(req: Request, res: Response, next: NextFunction) {
  try {
    const balance = await walletService.getBalance(req.user!.id);
    res.json({ balance });
  } catch (error) {
    next(error);
  }
}
