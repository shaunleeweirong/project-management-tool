'use client';

import { CellValue } from '@/types/table';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface SelectCellProps {
  value: CellValue;
  options: string[];
  onChange: (value: string) => void;
}

export function SelectCell({ value, options, onChange }: SelectCellProps) {
  const current = value != null ? String(value) : '';

  return (
    <Select value={current} onValueChange={onChange}>
      <SelectTrigger className="w-full h-full border-0 shadow-none rounded-none px-2 py-1.5 text-sm focus-visible:ring-0 focus-visible:border-0">
        <SelectValue placeholder={<span className="text-muted-foreground">Select...</span>}>
          {current ? (
            <Badge variant="secondary" className="text-xs font-normal">
              {current}
            </Badge>
          ) : null}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {options.map((opt) => (
          <SelectItem key={opt} value={opt}>
            <Badge variant="secondary" className="text-xs font-normal">
              {opt}
            </Badge>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
