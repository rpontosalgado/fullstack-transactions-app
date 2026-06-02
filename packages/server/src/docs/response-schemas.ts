import { z } from 'zod';
import { extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi';

extendZodWithOpenApi(z);

export const userSchema = z
  .object({
    id: z.string().uuid().openapi({
      description: 'User UUID',
      example: '0a8a8b8c-1234-4abc-9def-0123456789ab',
    }),
    name: z.string().openapi({
      description: 'Full name',
      example: 'Joao Silva',
    }),
    email: z.string().email().openapi({
      description: 'Email address',
      example: 'joao@email.com',
    }),
    role: z.enum(['admin', 'user']).openapi({
      description: 'User role; admins can upload transactions and see all users',
      example: 'user',
    }),
  })
  .openapi('User');

export const authResponseSchema = z
  .object({
    user: userSchema.openapi({
      description: 'The authenticated user',
    }),
    token: z.string().openapi({
      description: 'JWT bearer token to use in the Authorization header',
      example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
    }),
  })
  .openapi('AuthResponse');

export const transactionUserRefSchema = z
  .object({
    id: z.string().uuid().openapi({ example: '0a8a8b8c-1234-4abc-9def-0123456789ab' }),
    name: z.string().openapi({ example: 'Joao Silva' }),
    email: z.string().email().openapi({ example: 'joao@email.com' }),
  })
  .openapi('TransactionUser');

export const transactionSchema = z
  .object({
    id: z.string().uuid().openapi({
      description: 'Transaction UUID',
      example: '0a8a8b8c-1234-4abc-9def-0123456789ab',
    }),
    userId: z.string().uuid().openapi({
      description: 'Owning user UUID',
      example: '0a8a8b8c-1234-4abc-9def-0123456789ab',
    }),
    cpf: z.string().openapi({
      description: 'CPF (digits only)',
      example: '28227930000',
    }),
    description: z.string().openapi({
      description: 'Transaction description',
      example: 'Venda do produto X',
    }),
    transactionDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .openapi({
        description: 'Transaction date (YYYY-MM-DD)',
        example: '2022-10-10',
      }),
    points: z.number().int().openapi({
      description: 'Points earned (used for the wallet balance)',
      example: 10000,
    }),
    value: z.number().openapi({
      description: 'Transaction value (BRL)',
      example: 10000.0,
    }),
    status: z.enum(['Aprovado', 'Reprovado', 'Em avaliação']).openapi({
      description: 'Current status',
      example: 'Aprovado',
    }),
    user: transactionUserRefSchema.optional().openapi({
      description: 'Owning user summary (admin views only)',
    }),
  })
  .openapi('Transaction');

export const transactionListResponseSchema = z
  .object({
    data: z.array(transactionSchema).openapi({
      description: 'Transactions for the current page',
    }),
    page: z.number().int().openapi({ example: 1 }),
    limit: z.number().int().openapi({ example: 20 }),
    total: z.number().int().openapi({ example: 42 }),
  })
  .openapi('TransactionListResponse');

export const walletBalanceSchema = z
  .object({
    balance: z.number().openapi({
      description: 'Wallet balance (sum of points for approved transactions)',
      example: 10000,
    }),
  })
  .openapi('WalletBalance');

export const errorResponseSchema = z
  .object({
    error: z.string().openapi({
      description: 'Human-readable error message',
      example: 'Invalid credentials',
    }),
  })
  .openapi('ErrorResponse');

export const validationErrorResponseSchema = z
  .object({
    error: z.literal('Validation failed').openapi({
      example: 'Validation failed',
    }),
    details: z
      .array(
        z.object({
          field: z.string().openapi({
            description: 'Dotted path to the failing field',
            example: 'email',
          }),
          message: z.string().openapi({
            description: 'Validation message',
            example: 'Invalid email format',
          }),
        }),
      )
      .openapi({
        description: 'Per-field validation failures',
      }),
  })
  .openapi('ValidationErrorResponse');

export const healthResponseSchema = z
  .object({
    status: z.literal('ok').openapi({
      description: 'Always "ok" when the database is reachable',
      example: 'ok',
    }),
  })
  .openapi('HealthResponse');

export const uploadResultSchema = z
  .object({
    imported: z.number().int().openapi({
      description: 'Number of rows successfully created',
      example: 10,
    }),
    skipped: z.number().int().openapi({
      description: 'Number of rows skipped due to errors',
      example: 2,
    }),
    errors: z.array(z.string()).openapi({
      description: 'Per-row error messages for the skipped rows',
      example: ['Row 3: CPF 99999999999 not found'],
    }),
  })
  .openapi('UploadResult');
