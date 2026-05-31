import styled from 'styled-components';

export const Row = styled.tr<{ $even: boolean }>`
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ $even, theme }) => $even ? theme.colors.rowEven : theme.colors.surface};
  transition: background 0.1s;

  &:hover {
    background: ${({ theme }) => theme.colors.rowHover};
  }
`;

export const Cell = styled.td`
  padding: ${({ theme }) => theme.spacing.sm};
  font-size: 0.875rem;
  color: ${({ theme }) => theme.colors.text};
`;