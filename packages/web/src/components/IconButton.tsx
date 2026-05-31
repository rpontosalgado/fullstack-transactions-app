import type { ReactNode } from 'react';
import { Button } from './IconButton.styles';

interface IconButtonProps {
  icon: ReactNode;
  onClick: () => void;
  ariaLabel: string;
}

export default function IconButton({ icon, onClick, ariaLabel }: IconButtonProps) {
  return (
    <Button onClick={onClick} aria-label={ariaLabel} type="button">
      {icon}
    </Button>
  );
}