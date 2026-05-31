/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect, vi } from 'vitest';
import { Transaction } from '../models/Transaction';

vi.mock('../models/Transaction', () => ({
  Transaction: {
    findAndCountAll: vi.fn(),
  },
}));

vi.mock('../models/User', () => ({
  User: {},
}));

import { listTransactions } from './transaction.service';

const mockedFindAndCountAll = vi.mocked(Transaction.findAndCountAll);

describe('transaction.service.listTransactions', () => {
  it('caps limit to 100 when a higher value is provided', async () => {
    mockedFindAndCountAll.mockResolvedValueOnce({ rows: [], count: 0 } as any);

    await listTransactions({ page: 1, limit: 9999 });

    const callArgs = mockedFindAndCountAll.mock.calls[0][0] as any;
    expect(callArgs.limit).toBe(100);
  });
});