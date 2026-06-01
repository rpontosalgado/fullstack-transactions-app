import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import { apiReference } from '@scalar/express-api-reference';
import { sequelize } from './config/database';
import { env } from './config/env';
import './models';
import { getOpenApiSpec } from './docs/openapi';
import authRoutes from './routes/auth.routes';
import transactionRoutes from './routes/transaction.routes';
import walletRoutes from './routes/wallet.routes';
import { errorHandler } from './middleware/errorHandler';
import { requestLogger } from './middleware/requestLogger';
import { User } from './models/User';
import { runSeed } from './seed-data';

const app = express();

if (process.env.NODE_ENV !== 'test') {
  app.use(requestLogger);
}
app.use(cors());
app.use(express.json());

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { error: 'Too many requests, please try again later' },
  skip: () => process.env.NODE_ENV === 'development',
});

app.get('/api/health', async (_req, res) => {
  try {
    await sequelize.authenticate();
    res.json({ status: 'ok' });
  } catch {
    res.status(503).json({ error: 'Database unavailable' });
  }
});

app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);
app.use('/api/auth', authRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/wallet', walletRoutes);

app.get('/api/docs.json', (_req, res) => {
  res.json(getOpenApiSpec());
});
app.use('/api/docs', apiReference({ url: '/api/docs.json' }));

app.use((_req, res) => {
  res.status(404).json({ error: 'Not found' });
});

app.use(errorHandler);

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled Rejection:', reason);
  process.exit(1);
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
  process.exit(1);
});

async function start() {
  try {
    if (process.stdout.isTTY) {
      console.clear();
    }
    await sequelize.authenticate();
    console.log('Database connection established');

    await sequelize.sync();
    console.log('Database synchronized');

    const userCount = await User.count();
    if (userCount === 0) {
      console.log('No data found, seeding database...');
      await runSeed();
      console.log('Database seeded');
    }

    app.listen(env.port, () => {
      const baseUrl = `http://localhost:${env.port}`;
      console.log(`Server running on port ${env.port}`);
      console.log(`  API base:    ${baseUrl}/api`);
      console.log(`  Health:      ${baseUrl}/api/health`);
      console.log(`  OpenAPI:     ${baseUrl}/api/docs.json`);
      console.log(`  Docs (UI):   ${baseUrl}/api/docs`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

start();