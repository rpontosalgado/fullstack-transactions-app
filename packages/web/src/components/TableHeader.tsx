import { HeaderRow, HeaderCell } from './TableHeader.styles';

interface TableHeaderProps {
  adminView?: boolean;
}

export default function TableHeader({ adminView }: TableHeaderProps) {
  return (
    <thead>
      <HeaderRow>
        {adminView && <HeaderCell>Usuário</HeaderCell>}
        <HeaderCell>CPF</HeaderCell>
        <HeaderCell>Descrição</HeaderCell>
        <HeaderCell>Data</HeaderCell>
        <HeaderCell>Pontos</HeaderCell>
        <HeaderCell>Valor</HeaderCell>
        <HeaderCell>Status</HeaderCell>
      </HeaderRow>
    </thead>
  );
}