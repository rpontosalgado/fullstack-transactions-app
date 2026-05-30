import { useEffect, useState } from 'react';
import apiClient from '../api/client';
import { useAuth } from '../contexts/AuthContext';

export default function Wallet() {
  const { user } = useAuth();
  const [balance, setBalance] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchBalance() {
      try {
        const { data } = await apiClient.get('/wallet');
        setBalance(data.balance);
      } catch {
        setError('Failed to load balance');
      } finally {
        setLoading(false);
      }
    }
    fetchBalance();
  }, []);

  if (loading) return <p>Loading...</p>;
  if (error) return <p style={{ color: 'red' }}>{error}</p>;

  return (
    <div>
      <h1>Wallet</h1>
      <p>
        <strong>{user?.email}</strong>
      </p>
      <p style={{ fontSize: '2rem', fontWeight: 'bold' }}>{balance?.toLocaleString()} points</p>
      <p style={{ color: '#666' }}>Approved transactions only</p>
    </div>
  );
}
