import { Button } from './ClearButton.styles';

interface ClearButtonProps {
  onClick: () => void;
}

export default function ClearButton({ onClick }: ClearButtonProps) {
  return <Button type="button" onClick={onClick}>Limpar</Button>;
}