'use client';

import { CellValue } from '@/types/table';
import { Checkbox } from '@/components/ui/checkbox';

interface CheckboxCellProps {
  value: CellValue;
  onChange: (value: boolean) => void;
}

export function CheckboxCell({ value, onChange }: CheckboxCellProps) {
  return (
    <div className="w-full h-full flex items-center justify-center min-h-[32px]">
      <Checkbox
        checked={value === true}
        onCheckedChange={(checked) => onChange(checked === true)}
      />
    </div>
  );
}
