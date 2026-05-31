import { useRef } from 'react';
import styled from 'styled-components';

const Label = styled.label`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  padding: ${({ theme }) => theme.spacing.sm} ${({ theme }) => theme.spacing.md};
  border: 1px dashed ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.sm};
  cursor: pointer;
  font-size: 0.875rem;
  color: ${({ theme }) => theme.colors.textSecondary};
  transition: border-color 0.15s;

  &:hover {
    border-color: ${({ theme }) => theme.colors.primary};
    color: ${({ theme }) => theme.colors.primary};
  }
`;

const HiddenInput = styled.input`
  display: none;
`;

const FileName = styled.span`
  color: ${({ theme }) => theme.colors.text};
`;

interface FileInputProps {
  onChange: (file: File | null) => void;
  accept?: string;
}

export default function FileInput({ onChange, accept = '.xlsx,.csv' }: FileInputProps) {
  const ref = useRef<HTMLInputElement>(null);

  return (
    <Label>
      <span>Selecionar arquivo</span>
      <FileName>{ref.current?.files?.[0]?.name ?? ''}</FileName>
      <HiddenInput ref={ref} type="file" accept={accept} onChange={(e) => onChange(e.target.files?.[0] ?? null)} />
    </Label>
  );
}