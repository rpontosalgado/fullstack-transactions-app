import { useState } from 'react';

interface Filters {
  cpf?: string;
  description?: string;
  status?: string;
  dateFrom?: string;
  dateTo?: string;
  valueMin?: string;
  valueMax?: string;
}

interface FilterBarProps {
  onFilter: (filters: Filters) => void;
  showCPF?: boolean;
}

export default function FilterBar({ onFilter, showCPF = false }: FilterBarProps) {
  const [cpf, setCpf] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [valueMin, setValueMin] = useState('');
  const [valueMax, setValueMax] = useState('');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onFilter({
      cpf: cpf || undefined,
      description: description || undefined,
      status: status || undefined,
      dateFrom: dateFrom || undefined,
      dateTo: dateTo || undefined,
      valueMin: valueMin || undefined,
      valueMax: valueMax || undefined,
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}
    >
      {showCPF && <input placeholder="CPF" value={cpf} onChange={(e) => setCpf(e.target.value)} />}
      <input
        placeholder="Description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />
      <select value={status} onChange={(e) => setStatus(e.target.value)}>
        <option value="">All statuses</option>
        <option value="Aprovado">Aprovado</option>
        <option value="Reprovado">Reprovado</option>
        <option value="Em avaliação">Em avaliação</option>
      </select>
      <input
        type="date"
        placeholder="From date"
        value={dateFrom}
        onChange={(e) => setDateFrom(e.target.value)}
      />
      <input
        type="date"
        placeholder="To date"
        value={dateTo}
        onChange={(e) => setDateTo(e.target.value)}
      />
      <input
        type="number"
        placeholder="Min value"
        value={valueMin}
        onChange={(e) => setValueMin(e.target.value)}
      />
      <input
        type="number"
        placeholder="Max value"
        value={valueMax}
        onChange={(e) => setValueMax(e.target.value)}
      />
      <button type="submit">Filter</button>
    </form>
  );
}
