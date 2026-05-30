import { useState } from 'react';
import apiClient from '../api/client';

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
      setError('Please select a file');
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
      setError('Upload failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h1>Upload Transactions</h1>
      <form onSubmit={handleSubmit}>
        <input
          type="file"
          accept=".xlsx,.csv"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        />
        <button type="submit" disabled={loading}>
          {loading ? 'Uploading...' : 'Upload'}
        </button>
      </form>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      {result && (
        <div
          style={{
            marginTop: '1rem',
            padding: '1rem',
            background: '#f0f0f0',
            borderRadius: '4px',
          }}
        >
          <p>Imported: {result.imported}</p>
          <p>Skipped: {result.skipped}</p>
          {result.errors.length > 0 && (
            <ul>
              {result.errors.map((err, i) => (
                <li key={i} style={{ color: '#856404' }}>
                  {err}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
