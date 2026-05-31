import { Container, PageButton, PageInfo } from './PaginationBar.styles';

interface PaginationBarProps {
  page: number;
  totalPages: number;
  total: number;
  onPrev: () => void;
  onNext: () => void;
}

export default function PaginationBar({ page, totalPages, total, onPrev, onNext }: PaginationBarProps) {
  return (
    <Container>
      <PageButton disabled={page <= 1} onClick={onPrev}>Anterior</PageButton>
      <PageInfo>Página {page} de {totalPages} ({total} total)</PageInfo>
      <PageButton disabled={page >= totalPages} onClick={onNext}>Próximo</PageButton>
    </Container>
  );
}