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
  dateFrom: z.string().optional(),
  dateTo: z.string().optional(),
  valueMin: z.string().optional(),
  valueMax: z.string().optional(),
  status: z.enum(['Aprovado', 'Reprovado', 'Em avaliação']).optional(),
  page: z.string().optional(),
  limit: z.string().optional(),
});

export type TransactionQueryInput = z.infer<typeof transactionQuerySchema>;
