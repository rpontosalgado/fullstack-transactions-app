import { useState } from 'react';
import { Wallet, RefreshCw } from 'lucide-react';
import FilterBar from '../components/FilterBar';
import TransactionTable from '../components/TransactionTable';
import IconButton from '../components/IconButton';
import Modal from '../components/Modal';
import BalanceDisplay from '../components/BalanceDisplay';
import { Container, Header, Title, Actions, LogoutButton } from './UserView.styles';

interface UserViewProps {
  onLogout: () => void;
}

export default function UserView({ onLogout }: UserViewProps) {
  const [filters, setFilters] = useState<Record<string, string | undefined>>({});
  const [walletOpen, setWalletOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <Container>
      <Header>
        <Title>Extrato</Title>
        <Actions>
          <IconButton icon={<RefreshCw size={20} />} onClick={() => setRefreshKey((k) => k + 1)} ariaLabel="Atualizar" />
          <IconButton icon={<Wallet size={20} />} onClick={() => setWalletOpen(true)} ariaLabel="Carteira" />
          <LogoutButton onClick={onLogout}>Sair</LogoutButton>
        </Actions>
      </Header>
      <FilterBar onFilter={setFilters} />
      <TransactionTable filters={filters} refreshKey={refreshKey} />
      <Modal isOpen={walletOpen} onClose={() => setWalletOpen(false)} ariaLabel="Carteira">
        <BalanceDisplay />
      </Modal>
    </Container>
  );
}