'use client';

import { useState, useRef, useEffect } from 'react';
import { CellValue } from '@/types/table';

interface NumberCellProps {
  value: CellValue;
  onChange: (value: number | null) => void;
}

export function NumberCell({ value, onChange }: NumberCellProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value != null ? String(value) : '');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [editing]);

  const save = () => {
    setEditing(false);
    if (draft === '') {
      onChange(null);
    } else {
      const num = Number(draft);
      onChange(isNaN(num) ? null : num);
    }
  };

  if (editing) {
    return (
      <input
        ref={inputRef}
        type="number"
        className="w-full h-full bg-transparent outline-none text-sm px-2 py-1.5 border border-ring rounded-sm"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={save}
        onKeyDown={(e) => {
          if (e.key === 'Enter') save();
          if (e.key === 'Escape') {
            setDraft(value != null ? String(value) : '');
            setEditing(false);
          }
        }}
      />
    );
  }

  return (
    <div
      className="w-full h-full px-2 py-1.5 text-sm cursor-text truncate min-h-[32px] flex items-center"
      onClick={() => {
        setDraft(value != null ? String(value) : '');
        setEditing(true);
      }}
    >
      {value != null && value !== '' ? String(value) : <span className="text-muted-foreground">&nbsp;</span>}
    </div>
  );
}
