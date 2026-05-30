import { fn, col } from 'sequelize';
import { Transaction } from '../models/Transaction';

export async function getBalance(userId: string): Promise<number> {
  const result = await Transaction.findOne({
    attributes: [[fn('SUM', col('points')), 'total']],
    where: { userId, status: 'Aprovado' },
    raw: true,
  });

  const total = (result as { total: string | null } | null)?.total;
  return total ? Number(total) : 0;
}
