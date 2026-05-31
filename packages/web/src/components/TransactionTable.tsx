import { useEffect, useState } from 'react';
import apiClient from '../api/client';
import { useAuth } from '../contexts/AuthContext';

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
  filters: Record<string, string | undefined>;
  adminView?: boolean;
}

export default function TransactionTable({ filters, adminView }: TransactionTableProps) {
  const { user } = useAuth();
  const [data, setData] = useState<Transaction[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setData([]);
    setPage(1);
    setTotal(0);
    setError('');
  }, [user?.id]);

  const limit = 10;

  useEffect(() => {
    async function fetchTransactions() {
      setLoading(true);
      setError('');
      try {
        const params: Record<string, string> = { page: String(page), limit: String(limit) };
        for (const [key, value] of Object.entries(filters)) {
          if (value) params[key] = value;
        }
        const { data: result } = await apiClient.get('/transactions', { params });
        setData(result.data);
        setTotal(result.total);
      } catch {
        setError('Failed to load transactions');
      } finally {
        setLoading(false);
      }
    }
    fetchTransactions();
  }, [filters, page, limit, user?.id]);

  const totalPages = Math.ceil(total / limit);

  if (loading) return <p>Loading...</p>;
  if (error) return <p style={{ color: 'red' }}>{error}</p>;

  return (
    <div>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ textAlign: 'left', borderBottom: '2px solid #ddd' }}>
            {adminView && <th>User</th>}
            <th>CPF</th>
            <th>Description</th>
            <th>Date</th>
            <th>Points</th>
            <th>Value</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {data.map((tx) => (
            <tr key={tx.id} style={{ borderBottom: '1px solid #eee' }}>
              {adminView && <td>{tx.User?.name ?? tx.User?.email ?? '-'}</td>}
              <td>{tx.cpf}</td>
              <td>{tx.description}</td>
              <td>{tx.transactionDate}</td>
              <td>{tx.points.toLocaleString()}</td>
              <td>{Number(tx.value).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
              <td>{tx.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div style={{ marginTop: '1rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
        <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
          Previous
        </button>
        <span>
          Page {page} of {totalPages} ({total} total)
        </span>
        <button disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
          Next
        </button>
      </div>
    </div>
  );
}
