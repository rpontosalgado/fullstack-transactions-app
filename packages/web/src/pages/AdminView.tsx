import { useState } from 'react';
import { Upload } from 'lucide-react';
import FilterBar from '../components/FilterBar';
import TransactionTable from '../components/TransactionTable';
import IconButton from '../components/IconButton';
import Modal from '../components/Modal';
import UploadForm from '../components/UploadForm';
import { Container, Header, Title, Actions, LogoutButton } from './AdminView.styles';

interface AdminViewProps {
  onLogout: () => void;
}

export default function AdminView({ onLogout }: AdminViewProps) {
  const [filters, setFilters] = useState<Record<string, string | undefined>>({});
  const [uploadOpen, setUploadOpen] = useState(false);

  return (
    <Container>
      <Header>
        <Title>Relatórios</Title>
        <Actions>
          <IconButton icon={<Upload size={20} />} onClick={() => setUploadOpen(true)} ariaLabel="Importar" />
          <LogoutButton onClick={onLogout}>Sair</LogoutButton>
        </Actions>
      </Header>
      <FilterBar onFilter={setFilters} showCPF />
      <TransactionTable filters={filters} adminView />
      <Modal isOpen={uploadOpen} onClose={() => setUploadOpen(false)} ariaLabel="Importar">
        <UploadForm />
      </Modal>
    </Container>
  );
}