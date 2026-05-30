import { useState } from 'react';
import FilterBar from '../components/FilterBar';
import TransactionTable from '../components/TransactionTable';

export default function Extract() {
  const [filters, setFilters] = useState<Record<string, string | undefined>>({});

  return (
    <div>
      <h1>Extract</h1>
      <FilterBar onFilter={setFilters} />
      <TransactionTable filters={filters} />
    </div>
  );
}
