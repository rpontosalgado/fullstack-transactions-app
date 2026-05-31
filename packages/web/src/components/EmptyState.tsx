import styled from 'styled-components';

const Container = styled.div`
  text-align: center;
  padding: ${({ theme }) => theme.spacing.xl};
  color: ${({ theme }) => theme.colors.textSecondary};
  font-size: 0.875rem;
`;

export default function EmptyState() {
  return <Container>Nenhuma transação encontrada</Container>;
}