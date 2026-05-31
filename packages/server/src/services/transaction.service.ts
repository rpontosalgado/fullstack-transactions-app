import { Op } from 'sequelize';
import { User } from '../models/User';
import { Transaction } from '../models/Transaction';
import { parseSpreadsheet } from '../utils/spreadsheet';
import type { TransactionQueryInput } from '../validators/schemas';

export async function listTransactions(filters: TransactionQueryInput, userId?: string) {
  const page = filters.page ? Number(filters.page) : 1;
  const limit = filters.limit ? Number(filters.limit) : 20;
  const offset = (page - 1) * limit;

  const where: Record<string, unknown> = {};

  if (userId !== undefined) {
    where['userId'] = userId;
  }

  if (filters.cpf) {
    where['cpf'] = filters.cpf;
  }

  if (filters.description) {
    where['description'] = { [Op.like]: `%${filters.description}%` };
  }

  if (filters.status) {
    where['status'] = filters.status;
  }

  if (filters.dateFrom || filters.dateTo) {
    const dateFilter: Record<string, unknown> = {};
    if (filters.dateFrom) {
      dateFilter['$gte'] = filters.dateFrom;
    }
    if (filters.dateTo) {
      dateFilter['$lte'] = filters.dateTo;
    }
    where['transactionDate'] = dateFilter;
  }

  if (filters.valueMin || filters.valueMax) {
    const valueFilter: Record<string, number> = {};
    if (filters.valueMin) {
      valueFilter['$gte'] = Number(filters.valueMin);
    }
    if (filters.valueMax) {
      valueFilter['$lte'] = Number(filters.valueMax);
    }
    where['value'] = valueFilter;
  }

  const { rows, count } = await Transaction.findAndCountAll({
    where,
    include: [{ model: User, attributes: ['id', 'name', 'email'] }],
    order: [['transactionDate', 'DESC']],
    limit,
    offset,
  });

  return { data: rows, page, limit, total: count };
}

export async function uploadTransactions(fileBuffer: Buffer) {
  const rows = parseSpreadsheet(fileBuffer);

  if (rows.length === 0) {
    return { imported: 0, skipped: 0, errors: ['Could not parse any rows from file'] };
  }

  const users = await User.findAll();
  const userByCPF = new Map<string, User>();
  for (const user of users) {
    if (user.cpf) {
      userByCPF.set(user.cpf, user);
    }
  }

  const validStatuses: Array<Transaction['status']> = ['Aprovado', 'Reprovado', 'Em avaliação'];
  const toCreate: Array<{
    userId: string;
    cpf: string;
    description: string;
    transactionDate: string;
    points: number;
    value: number;
    status: Transaction['status'];
  }> = [];
  const errors: string[] = [];
  let skipped = 0;

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const rowNum = i + 2;

    const user = userByCPF.get(row.cpf);
    if (!user) {
      skipped++;
      errors.push(`Row ${rowNum}: CPF ${row.cpf} not found`);
      continue;
    }

    const status = row.status as Transaction['status'];
    if (!validStatuses.includes(status)) {
      skipped++;
      errors.push(`Row ${rowNum}: Invalid status "${status}"`);
      continue;
    }

    if (!row.description || !row.transactionDate) {
      skipped++;
      errors.push(`Row ${rowNum}: Missing required fields`);
      continue;
    }

    toCreate.push({
      userId: user.id,
      cpf: row.cpf,
      description: row.description,
      transactionDate: row.transactionDate,
      points: row.points,
      value: row.value,
      status,
    });
  }

  await Transaction.bulkCreate(toCreate);

  return {
    imported: toCreate.length,
    skipped,
    errors,
  };
}
