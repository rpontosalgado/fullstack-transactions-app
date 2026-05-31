import { Label, Input } from './FilterInput.styles';

interface FilterInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string;
}

export default function FilterInput({ label, value, onChange, type = 'text', placeholder }: FilterInputProps) {
  return (
    <Label>
      {label}
      <Input type={type} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} />
    </Label>
  );
}