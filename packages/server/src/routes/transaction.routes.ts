import { Router } from 'express';
import * as transactionController from '../controllers/transaction.controller';
import { authMiddleware } from '../middleware/auth';

const router = Router();

router.use(authMiddleware);
router.get('/', transactionController.list);

export default router;
