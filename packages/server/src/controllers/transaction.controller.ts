import { Request, Response, NextFunction } from 'express';
import multer from 'multer';
import { transactionQuerySchema } from '../validators/schemas';
import * as transactionService from '../services/transaction.service';

import { AppError } from '../utils/AppError';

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

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'text/csv',
      'application/vnd.ms-excel',
    ];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only .xlsx and .csv files are allowed.'));
    }
  },
});

export async function uploadFile(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.file) {
      throw new AppError(400, 'No file uploaded');
    }
    const result = await transactionService.uploadTransactions(req.file.buffer);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}

export const uploadMiddleware = upload.single('file');
