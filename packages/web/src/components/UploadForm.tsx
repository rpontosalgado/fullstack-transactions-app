import { useState } from 'react';
import apiClient from '../api/client';
import FileInput from './FileInput';
import { Container, Title, Form, SubmitButton, ErrorMessage, ResultBox, ErrorItem } from './UploadForm.styles';

export default function UploadForm() {
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<{
    imported: number;
    skipped: number;
    errors: string[];
  } | null>(null);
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
    setResult(null);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const { data } = await apiClient.post('/transactions/upload', formData);
      setResult(data);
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
      {result && (
        <ResultBox>
          <p>Importados: {result.imported}</p>
          <p>Ignorados: {result.skipped}</p>
          {result.errors.length > 0 && (
            <ul>
              {result.errors.map((err, i) => (
                <ErrorItem key={i}>{err}</ErrorItem>
              ))}
            </ul>
          )}
        </ResultBox>
      )}
    </Container>
  );
}