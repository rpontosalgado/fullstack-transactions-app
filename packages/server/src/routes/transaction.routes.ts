import { Router } from 'express';
import * as transactionController from '../controllers/transaction.controller';
import { authMiddleware } from '../middleware/auth';
import { adminMiddleware } from '../middleware/admin';

const router = Router();

router.use(authMiddleware);
router.get('/', transactionController.list);
router.post(
  '/upload',
  adminMiddleware,
  transactionController.uploadMiddleware,
  transactionController.uploadFile,
);

export default router;
