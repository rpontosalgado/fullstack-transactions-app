import { useState } from 'react';
import FilterInput from './FilterInput';
import FilterSelect from './FilterSelect';
import FilterButton from './FilterButton';
import ClearButton from './ClearButton';
import { Form, ButtonGroup } from './FilterBar.styles';

export interface Filters {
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

const STATUS_OPTIONS = [
  { value: '', label: 'Todos os status' },
  { value: 'Aprovado', label: 'Aprovado' },
  { value: 'Reprovado', label: 'Reprovado' },
  { value: 'Em avaliação', label: 'Em avaliação' },
];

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

  function handleClear() {
    setCpf('');
    setDescription('');
    setStatus('');
    setDateFrom('');
    setDateTo('');
    setValueMin('');
    setValueMax('');
    onFilter({});
  }

  return (
    <Form onSubmit={handleSubmit}>
      {showCPF && <FilterInput label="CPF" value={cpf} onChange={setCpf} placeholder="CPF" />}
      <FilterInput label="Descrição" value={description} onChange={setDescription} placeholder="Descrição" />
      <FilterSelect label="Status" value={status} onChange={setStatus} options={STATUS_OPTIONS} />
      <FilterInput label="Data inicial" value={dateFrom} onChange={setDateFrom} type="date" />
      <FilterInput label="Data final" value={dateTo} onChange={setDateTo} type="date" />
      <FilterInput label="Valor mínimo" value={valueMin} onChange={setValueMin} type="number" placeholder="Mín" />
      <FilterInput label="Valor máximo" value={valueMax} onChange={setValueMax} type="number" placeholder="Máx" />
      <ButtonGroup>
        <FilterButton />
        <ClearButton onClick={handleClear} />
      </ButtonGroup>
    </Form>
  );
}