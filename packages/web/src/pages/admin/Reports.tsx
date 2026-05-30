import { useState } from 'react';
import FilterBar from '../../components/FilterBar';
import TransactionTable from '../../components/TransactionTable';

export default function Reports() {
  const [filters, setFilters] = useState<Record<string, string | undefined>>({});

  return (
    <div>
      <h1>Reports</h1>
      <FilterBar onFilter={setFilters} showCPF />
      <TransactionTable filters={filters} adminView />
    </div>
  );
}
