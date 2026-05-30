import { Op } from 'sequelize';
import { User } from '../models/User';
import { Transaction } from '../models/Transaction';
import type { TransactionQueryInput } from '../validators/schemas';

export async function listTransactions(filters: TransactionQueryInput, userId?: number) {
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
    where['transDate'] = dateFilter;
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
    order: [['transDate', 'DESC']],
    limit,
    offset,
  });

  return { data: rows, page, limit, total: count };
}
