import { useState } from 'react';
import apiClient from '../api/client';
import FileInput from './FileInput';
import { Container, Title, Form, SubmitButton, ErrorMessage } from './UploadForm.styles';

interface UploadResult {
  imported: number;
  skipped: number;
  errors: string[];
}

interface UploadFormProps {
  onSuccess?: (result: UploadResult) => void;
}

export default function UploadForm({ onSuccess }: UploadFormProps) {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) {
      setError('Selecione um arquivo');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('file', file);
      const { data } = await apiClient.post('/transactions/upload', formData);
      onSuccess?.(data);
    } catch {
      setError('Falha no upload');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Container>
      <Title>Importar transações</Title>
      <Form onSubmit={handleSubmit}>
        <FileInput onChange={setFile} />
        <SubmitButton type="submit" disabled={loading}>
          {loading ? 'Importando...' : 'Importar'}
        </SubmitButton>
      </Form>
      {error && <ErrorMessage>{error}</ErrorMessage>}
    </Container>
  );
}