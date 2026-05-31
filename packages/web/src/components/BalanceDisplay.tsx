import apiClient from '../api/client';
import { useAuth } from '../contexts/AuthContext';
import { useEffect, useState } from 'react';
import { Container, Label, Value, Note } from './BalanceDisplay.styles';

export default function BalanceDisplay() {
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
        setError('Falha ao carregar saldo');
      } finally {
        setLoading(false);
      }
    }
    fetchBalance();
  }, []);

  if (loading) return <Container><p>Carregando...</p></Container>;
  if (error) return <Container><p style={{ color: 'red' }}>{error}</p></Container>;

  return (
    <Container>
      <Label>Saldo da carteira</Label>
      <Value>{balance?.toLocaleString() ?? 0} pontos</Value>
      <Note>{user?.email}</Note>
      <Note>Apenas transações aprovadas</Note>
    </Container>
  );
}