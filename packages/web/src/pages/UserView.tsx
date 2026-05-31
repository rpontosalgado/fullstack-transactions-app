import { useState } from 'react';
import { Wallet } from 'lucide-react';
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

  return (
    <Container>
      <Header>
        <Title>Extrato</Title>
        <Actions>
          <IconButton icon={<Wallet size={20} />} onClick={() => setWalletOpen(true)} ariaLabel="Carteira" />
          <LogoutButton onClick={onLogout}>Sair</LogoutButton>
        </Actions>
      </Header>
      <FilterBar onFilter={setFilters} />
      <TransactionTable filters={filters} />
      <Modal isOpen={walletOpen} onClose={() => setWalletOpen(false)} ariaLabel="Carteira">
        <BalanceDisplay />
      </Modal>
    </Container>
  );
}