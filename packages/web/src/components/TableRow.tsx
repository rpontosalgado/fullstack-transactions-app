import { Row, Cell } from './TableRow.styles';

interface Transaction {
  id: number;
  cpf: string;
  description: string;
  transactionDate: string;
  points: number;
  value: number;
  status: string;
  User?: { name: string; email: string };
}

interface TableRowProps {
  tx: Transaction;
  even: boolean;
  adminView?: boolean;
}

const STATUS_COLORS: Record<string, string> = {
  Aprovado: '#059669',
  Reprovado: '#DC2626',
  'Em avaliação': '#D97706',
};

export default function TableRow({ tx, even, adminView }: TableRowProps) {
  return (
    <Row $even={even}>
      {adminView && <Cell>{tx.User?.name ?? tx.User?.email ?? '-'}</Cell>}
      <Cell>{tx.cpf}</Cell>
      <Cell>{tx.description}</Cell>
      <Cell>{tx.transactionDate}</Cell>
      <Cell>{tx.points.toLocaleString()}</Cell>
      <Cell>{Number(tx.value).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</Cell>
      <Cell style={{ color: STATUS_COLORS[tx.status] }}>{tx.status}</Cell>
    </Row>
  );
}