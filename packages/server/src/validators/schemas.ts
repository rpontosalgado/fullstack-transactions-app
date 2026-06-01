import { z } from 'zod';
import { extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi';

extendZodWithOpenApi(z);

export const registerSchema = z
  .object({
    name: z.string().min(1, 'Name is required').openapi({
      description: 'Full name of the new user',
      example: 'Joao Silva',
    }),
    email: z.string().email('Invalid email format').openapi({
      description: 'Email address (must be unique)',
      example: 'joao@email.com',
    }),
    cpf: z
      .string()
      .min(1, 'CPF is required')
      .transform((v) => v.replace(/\D/g, ''))
      .refine((v) => v.length === 11, 'CPF must have 11 digits')
      .openapi({
        description: 'Brazilian CPF (digits only, 11 characters)',
        example: '28227930000',
      }),
    password: z.string().min(6, 'Password must be at least 6 characters').openapi({
      description: 'Account password (minimum 6 characters)',
      example: 'password123',
    }),
  })
  .openapi('RegisterRequest');

export const loginSchema = z
  .object({
    email: z.string().email('Invalid email format').openapi({
      description: 'Registered email address',
      example: 'joao@email.com',
    }),
    password: z.string().min(1, 'Password is required').openapi({
      description: 'Account password',
      example: 'password123',
    }),
  })
  .openapi('LoginRequest');

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

export const transactionQuerySchema = z
  .object({
    cpf: z.string().optional().openapi({
      description: 'Filter by CPF (digits only)',
      example: '28227930000',
    }),
    description: z.string().optional().openapi({
      description: 'Substring match on transaction description',
      example: 'Venda',
    }),
    dateFrom: z
      .string()
      .datetime({ offset: true, message: 'Invalid date format' })
      .optional()
      .or(
        z
          .string()
          .regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format')
          .optional(),
      )
      .openapi({
        description: 'Earliest transaction date (ISO 8601 or YYYY-MM-DD)',
        example: '2022-01-01',
      }),
    dateTo: z
      .string()
      .datetime({ offset: true, message: 'Invalid date format' })
      .optional()
      .or(
        z
          .string()
          .regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format')
          .optional(),
      )
      .openapi({
        description: 'Latest transaction date (ISO 8601 or YYYY-MM-DD)',
        example: '2023-12-31',
      }),
    valueMin: z.coerce.number().min(0, 'Minimum value must be non-negative').optional().openapi({
      description: 'Minimum transaction value (inclusive)',
      example: 0,
    }),
    valueMax: z.coerce.number().min(0, 'Maximum value must be non-negative').optional().openapi({
      description: 'Maximum transaction value (inclusive)',
      example: 100000,
    }),
    status: z
      .enum(['Aprovado', 'Reprovado', 'Em avaliação'])
      .optional()
      .openapi({
        description: 'Filter by transaction status',
        example: 'Aprovado',
      }),
    page: z.coerce
      .number()
      .int('Page must be an integer')
      .min(1, 'Page must be at least 1')
      .max(10000, 'Page too large')
      .optional()
      .default(1)
      .openapi({
        description: '1-indexed page number',
        example: 1,
      }),
    limit: z.coerce
      .number()
      .int('Limit must be an integer')
      .min(1, 'Limit must be at least 1')
      .max(100, 'Limit must be at most 100')
      .optional()
      .default(20)
      .openapi({
        description: 'Page size (max 100)',
        example: 20,
      }),
  })
  .openapi('TransactionQuery');

export type TransactionQueryInput = z.infer<typeof transactionQuerySchema>;
