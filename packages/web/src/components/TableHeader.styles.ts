import styled from 'styled-components';

export const HeaderRow = styled.tr`
  text-align: left;
  border-bottom: 2px solid ${({ theme }) => theme.colors.border};
`;

export const HeaderCell = styled.th`
  padding: ${({ theme }) => theme.spacing.sm} ${({ theme }) => theme.spacing.sm};
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.textSecondary};
`;