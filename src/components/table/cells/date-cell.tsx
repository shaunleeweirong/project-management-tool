'use client';

import { useState, useRef, useEffect } from 'react';
import { format } from 'date-fns';
import { CellValue } from '@/types/table';

interface DateCellProps {
  value: CellValue;
  onChange: (value: string | null) => void;
}

export function DateCell({ value, onChange }: DateCellProps) {
  const [editing, setEditing] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const dateStr = value != null && value !== '' ? String(value) : '';

  useEffect(() => {
    if (editing) {
      inputRef.current?.focus();
      inputRef.current?.showPicker?.();
    }
  }, [editing]);

  const save = () => {
    setEditing(false);
  };

  let displayValue = '';
  if (dateStr) {
    try {
      displayValue = format(new Date(dateStr), 'MMM d, yyyy');
    } catch {
      displayValue = dateStr;
    }
  }

  if (editing) {
    return (
      <input
        ref={inputRef}
        type="date"
        className="w-full h-full bg-transparent outline-none text-sm px-2 py-1.5 border border-ring rounded-sm"
        value={dateStr}
        onChange={(e) => {
          onChange(e.target.value || null);
        }}
        onBlur={save}
        onKeyDown={(e) => {
          if (e.key === 'Enter') save();
          if (e.key === 'Escape') setEditing(false);
        }}
      />
    );
  }

  return (
    <div
      className="w-full h-full px-2 py-1.5 text-sm cursor-text truncate min-h-[32px] flex items-center"
      onClick={() => setEditing(true)}
    >
      {displayValue || <span className="text-muted-foreground">&nbsp;</span>}
    </div>
  );
}
