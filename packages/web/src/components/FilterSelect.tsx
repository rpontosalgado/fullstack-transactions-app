import { Label, Select } from './FilterSelect.styles';

interface FilterSelectProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}

export default function FilterSelect({ label, value, onChange, options }: FilterSelectProps) {
  return (
    <Label>
      {label}
      <Select value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </Select>
    </Label>
  );
}