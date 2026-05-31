import styled from 'styled-components';

export const Container = styled.div`
  text-align: center;
  padding: ${({ theme }) => theme.spacing.lg};
`;

export const Label = styled.p`
  color: ${({ theme }) => theme.colors.textSecondary};
  font-size: 0.875rem;
  margin-bottom: ${({ theme }) => theme.spacing.sm};
`;

export const Value = styled.p`
  font-size: 2rem;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.primary};
`;

export const Note = styled.p`
  color: ${({ theme }) => theme.colors.textSecondary};
  font-size: 0.75rem;
  margin-top: ${({ theme }) => theme.spacing.sm};
`;