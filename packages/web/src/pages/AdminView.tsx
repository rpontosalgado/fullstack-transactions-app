import { useState } from 'react';
import { Upload, RefreshCw } from 'lucide-react';
import FilterBar from '../components/FilterBar';
import TransactionTable from '../components/TransactionTable';
import IconButton from '../components/IconButton';
import Modal from '../components/Modal';
import UploadForm from '../components/UploadForm';
import UploadResult from '../components/UploadResult';
import { Container, Header, Title, Actions, LogoutButton } from './AdminView.styles';

interface UploadResultData {
  imported: number;
  skipped: number;
  errors: string[];
}

interface AdminViewProps {
  onLogout: () => void;
}

export default function AdminView({ onLogout }: AdminViewProps) {
  const [filters, setFilters] = useState<Record<string, string | undefined>>({});
  const [uploadOpen, setUploadOpen] = useState(false);
  const [resultOpen, setResultOpen] = useState(false);
  const [uploadResult, setUploadResult] = useState<UploadResultData | null>(null);
  const [uploadKey, setUploadKey] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);

  function handleUploadSuccess(result: UploadResultData) {
    setUploadResult(result);
    setUploadOpen(false);
    setResultOpen(true);
  }

  function handleResultClose() {
    setResultOpen(false);
    setUploadResult(null);
    setUploadKey((k) => k + 1);
    setRefreshKey((k) => k + 1);
  }

  return (
    <Container>
      <Header>
        <Title>Relatórios</Title>
        <Actions>
          <IconButton icon={<RefreshCw size={20} />} onClick={() => setRefreshKey((k) => k + 1)} ariaLabel="Atualizar" />
          <IconButton icon={<Upload size={20} />} onClick={() => setUploadOpen(true)} ariaLabel="Importar" />
          <LogoutButton onClick={onLogout}>Sair</LogoutButton>
        </Actions>
      </Header>
      <FilterBar onFilter={setFilters} showCPF />
      <TransactionTable filters={filters} adminView refreshKey={refreshKey} />
      <Modal isOpen={uploadOpen} onClose={() => setUploadOpen(false)} ariaLabel="Importar">
        <UploadForm key={uploadKey} onSuccess={handleUploadSuccess} />
      </Modal>
      <Modal isOpen={resultOpen} onClose={handleResultClose} ariaLabel="Resultado da importação">
        {uploadResult && <UploadResult imported={uploadResult.imported} skipped={uploadResult.skipped} errors={uploadResult.errors} />}
      </Modal>
    </Container>
  );
}