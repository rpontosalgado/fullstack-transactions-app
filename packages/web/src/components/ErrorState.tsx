import styled from 'styled-components';

const Container = styled.div`
  text-align: center;
  padding: ${({ theme }) => theme.spacing.md};
  color: ${({ theme }) => theme.colors.danger};
  font-size: 0.875rem;
`;

interface ErrorStateProps {
  message?: string;
}

export default function ErrorState({ message = 'Erro ao carregar dados' }: ErrorStateProps) {
  return <Container>{message}</Container>;
}