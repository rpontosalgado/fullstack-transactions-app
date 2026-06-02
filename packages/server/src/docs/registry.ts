import { OpenAPIRegistry } from '@asteasolutions/zod-to-openapi';
import { z } from 'zod';
import {
  loginSchema,
  registerSchema,
  transactionQuerySchema,
} from '../validators/schemas';
import {
  authResponseSchema,
  errorResponseSchema,
  healthResponseSchema,
  transactionListResponseSchema,
  uploadResultSchema,
  validationErrorResponseSchema,
  walletBalanceSchema,
} from './response-schemas';

export const openApiRegistry = new OpenAPIRegistry();

openApiRegistry.register('RegisterRequest', registerSchema);
openApiRegistry.register('LoginRequest', loginSchema);
openApiRegistry.register('TransactionQuery', transactionQuerySchema);

openApiRegistry.register('AuthResponse', authResponseSchema);
openApiRegistry.register('TransactionListResponse', transactionListResponseSchema);
openApiRegistry.register('WalletBalance', walletBalanceSchema);
openApiRegistry.register('ErrorResponse', errorResponseSchema);
openApiRegistry.register('ValidationErrorResponse', validationErrorResponseSchema);
openApiRegistry.register('HealthResponse', healthResponseSchema);
openApiRegistry.register('UploadResult', uploadResultSchema);

openApiRegistry.registerComponent('securitySchemes', 'bearerAuth', {
  type: 'http',
  scheme: 'bearer',
  bearerFormat: 'JWT',
});

openApiRegistry.registerPath({
  method: 'post',
  path: '/api/auth/register',
  tags: ['Auth'],
  security: [],
  summary: 'Register a new user',
  description: 'Creates a new user account and returns a JWT.',
  request: {
    body: {
      content: { 'application/json': { schema: registerSchema } },
      required: true,
    },
  },
  responses: {
    201: {
      description: 'Account created',
      content: { 'application/json': { schema: authResponseSchema } },
    },
    400: {
      description: 'Validation failed',
      content: { 'application/json': { schema: validationErrorResponseSchema } },
    },
    409: {
      description: 'Email or CPF already in use',
      content: { 'application/json': { schema: errorResponseSchema } },
    },
    429: {
      description: 'Too many requests (rate limit)',
      content: { 'application/json': { schema: errorResponseSchema } },
    },
  },
});

openApiRegistry.registerPath({
  method: 'post',
  path: '/api/auth/login',
  tags: ['Auth'],
  security: [],
  summary: 'Log in',
  description: 'Authenticates with email and password and returns a JWT.',
  request: {
    body: {
      content: { 'application/json': { schema: loginSchema } },
      required: true,
    },
  },
  responses: {
    200: {
      description: 'Authentication succeeded',
      content: { 'application/json': { schema: authResponseSchema } },
    },
    400: {
      description: 'Validation failed',
      content: { 'application/json': { schema: validationErrorResponseSchema } },
    },
    401: {
      description: 'Invalid credentials',
      content: { 'application/json': { schema: errorResponseSchema } },
    },
    429: {
      description: 'Too many requests (rate limit)',
      content: { 'application/json': { schema: errorResponseSchema } },
    },
  },
});

openApiRegistry.registerPath({
  method: 'get',
  path: '/api/transactions',
  tags: ['Transactions'],
  security: [{ bearerAuth: [] }],
  summary: 'List transactions',
  description:
    'Returns a paginated list of transactions. Regular users see only their own; admins see all.',
  request: {
    query: transactionQuerySchema,
  },
  responses: {
    200: {
      description: 'Transactions for the current page',
      content: { 'application/json': { schema: transactionListResponseSchema } },
    },
    400: {
      description: 'Validation failed',
      content: { 'application/json': { schema: validationErrorResponseSchema } },
    },
    401: {
      description: 'Missing or invalid token',
      content: { 'application/json': { schema: errorResponseSchema } },
    },
  },
});

openApiRegistry.registerPath({
  method: 'post',
  path: '/api/transactions/upload',
  tags: ['Transactions'],
  security: [{ bearerAuth: [] }],
  summary: 'Upload a spreadsheet of transactions (admin only)',
  description:
    'Accepts a .xlsx or .csv file in the `file` field. Rows are imported as transactions for the user identified by each row\'s CPF. Admin role required.',
  request: {
    body: {
      content: {
        'multipart/form-data': {
          schema: z.object({
            file: z.string().openapi({
              type: 'string',
              format: 'binary',
              description: 'Spreadsheet file (.xlsx or .csv), max 5MB',
            }),
          }),
        },
      },
      required: true,
    },
  },
  responses: {
    201: {
      description: 'File processed',
      content: { 'application/json': { schema: uploadResultSchema } },
    },
    400: {
      description: 'Missing or invalid file',
      content: { 'application/json': { schema: errorResponseSchema } },
    },
    401: {
      description: 'Missing or invalid token',
      content: { 'application/json': { schema: errorResponseSchema } },
    },
    403: {
      description: 'Caller is not an admin',
      content: { 'application/json': { schema: errorResponseSchema } },
    },
  },
});

openApiRegistry.registerPath({
  method: 'get',
  path: '/api/wallet',
  tags: ['Wallet'],
  security: [{ bearerAuth: [] }],
  summary: 'Get wallet balance',
  description: 'Returns the sum of points for the caller\'s approved transactions.',
  responses: {
    200: {
      description: 'Wallet balance',
      content: { 'application/json': { schema: walletBalanceSchema } },
    },
    401: {
      description: 'Missing or invalid token',
      content: { 'application/json': { schema: errorResponseSchema } },
    },
  },
});

openApiRegistry.registerPath({
  method: 'get',
  path: '/api/health',
  tags: ['Health'],
  security: [],
  summary: 'Liveness + database check',
  description: 'Returns 200 if the database is reachable, 503 otherwise.',
  responses: {
    200: {
      description: 'Service is healthy',
      content: { 'application/json': { schema: healthResponseSchema } },
    },
    503: {
      description: 'Database unavailable',
      content: { 'application/json': { schema: errorResponseSchema } },
    },
  },
});
