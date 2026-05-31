import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email format'),
  cpf: z.string()
    .min(1, 'CPF is required')
    .transform((v) => v.replace(/\D/g, ''))
    .refine((v) => v.length === 11, 'CPF must have 11 digits'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(1, 'Password is required'),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

export const transactionQuerySchema = z.object({
  cpf: z.string().optional(),
  description: z.string().optional(),
  dateFrom: z.string().datetime({ offset: true, message: 'Invalid date format' }).optional().or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format').optional()),
  dateTo: z.string().datetime({ offset: true, message: 'Invalid date format' }).optional().or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format').optional()),
  valueMin: z.coerce.number().min(0, 'Minimum value must be non-negative').optional(),
  valueMax: z.coerce.number().min(0, 'Maximum value must be non-negative').optional(),
  status: z.enum(['Aprovado', 'Reprovado', 'Em avaliação']).optional(),
  page: z.coerce.number().int('Page must be an integer').min(1, 'Page must be at least 1').max(10000, 'Page too large').optional().default(1),
  limit: z.coerce.number().int('Limit must be an integer').min(1, 'Limit must be at least 1').max(100, 'Limit must be at most 100').optional().default(20),
});

export type TransactionQueryInput = z.infer<typeof transactionQuerySchema>;