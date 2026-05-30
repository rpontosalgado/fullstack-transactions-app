import { Request, Response, NextFunction } from 'express';
import { transactionQuerySchema } from '../validators/schemas';
import * as transactionService from '../services/transaction.service';

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const filters = transactionQuerySchema.parse(req.query);
    const userId = req.user?.role === 'admin' ? undefined : req.user?.id;
    const result = await transactionService.listTransactions(filters, userId);
    res.json(result);
  } catch (error) {
    next(error);
  }
}
