import styled from 'styled-components';

const Container = styled.div`
  padding: ${({ theme }) => theme.spacing.md};
  text-align: center;
`;

const Stat = styled.p`
  font-size: 0.875rem;
  color: ${({ theme }) => theme.colors.text};
  margin-bottom: ${({ theme }) => theme.spacing.xs};
`;

const ErrorList = styled.ul`
  text-align: left;
  margin-top: ${({ theme }) => theme.spacing.sm};
  list-style: disc;
  padding-left: ${({ theme }) => theme.spacing.md};
`;

const ErrorItem = styled.li`
  color: ${({ theme }) => theme.colors.warning};
  font-size: 0.875rem;
`;

interface UploadResultProps {
  imported: number;
  skipped: number;
  errors: string[];
}

export default function UploadResult({ imported, skipped, errors }: UploadResultProps) {
  return (
    <Container>
      <Stat>Importados: {imported}</Stat>
      <Stat>Ignorados: {skipped}</Stat>
      {errors.length > 0 && (
        <ErrorList>
          {errors.map((err, i) => (
            <ErrorItem key={i}>{err}</ErrorItem>
          ))}
        </ErrorList>
      )}
    </Container>
  );
}