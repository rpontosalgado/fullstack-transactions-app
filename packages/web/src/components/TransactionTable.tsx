import { useEffect, useRef, useState } from 'react';
import apiClient from '../api/client';
import type { Filters } from './FilterBar';
import { useAuth } from '../contexts/AuthContext';
import TableHeader from './TableHeader';
import TableRow from './TableRow';
import PaginationBar from './PaginationBar';
import LoadingState from './LoadingState';
import ErrorState from './ErrorState';
import EmptyState from './EmptyState';
import { Card, Table } from './TransactionTable.styles';

interface Transaction {
  id: number;
  userId: number;
  cpf: string;
  description: string;
  transactionDate: string;
  points: number;
  value: number;
  status: string;
  User?: { id: number; name: string; email: string };
}

interface TransactionTableProps {
  filters: Filters;
  adminView?: boolean;
  refreshKey?: number;
}

export default function TransactionTable({ filters, adminView, refreshKey }: TransactionTableProps) {
  const { user } = useAuth();
  const [data, setData] = useState<Transaction[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const prevUserId = useRef(user?.id);

  const limit = 10;

  useEffect(() => {
    if (user?.id !== prevUserId.current) {
      setPage(1);
      setData([]);
      setTotal(0);
      setError('');
      prevUserId.current = user?.id;
    }
  }, [user?.id]);

  useEffect(() => {
    let cancelled = false;

    async function fetchTransactions() {
      setLoading(true);
      setError('');
      try {
        const params: Record<string, string> = { page: String(page), limit: String(limit) };
        for (const [key, value] of Object.entries(filters)) {
          if (value) params[key] = value;
        }
        const { data: result } = await apiClient.get('/transactions', { params });
        if (!cancelled) {
          setData(result.data);
          setTotal(result.total);
        }
      } catch {
        if (!cancelled) {
          setError('Erro ao carregar transações');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }
    fetchTransactions();
    return () => { cancelled = true; };
  }, [filters, page, limit, user?.id, refreshKey]);

  const totalPages = Math.ceil(total / limit);

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} />;

  return (
    <Card>
      {data.length === 0 ? (
        <EmptyState />
      ) : (
        <>
          <Table>
            <TableHeader adminView={adminView} />
            <tbody>
              {data.map((tx, i) => (
                <TableRow key={tx.id} tx={tx} even={i % 2 === 0} adminView={adminView} />
              ))}
            </tbody>
          </Table>
          <PaginationBar
            page={page}
            totalPages={totalPages}
            total={total}
            onPrev={() => setPage((p) => p - 1)}
            onNext={() => setPage((p) => p + 1)}
          />
        </>
      )}
    </Card>
  );
}