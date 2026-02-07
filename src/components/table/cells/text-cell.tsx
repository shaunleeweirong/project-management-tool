'use client';

import { useState, useRef, useEffect } from 'react';
import { CellValue } from '@/types/table';

interface TextCellProps {
  value: CellValue;
  onChange: (value: string) => void;
}

export function TextCell({ value, onChange }: TextCellProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(String(value ?? ''));
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [editing]);

  const save = () => {
    setEditing(false);
    onChange(draft);
  };

  if (editing) {
    return (
      <input
        ref={inputRef}
        className="w-full h-full bg-transparent outline-none text-sm px-2 py-1.5 border border-ring rounded-sm"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={save}
        onKeyDown={(e) => {
          if (e.key === 'Enter') save();
          if (e.key === 'Escape') {
            setDraft(String(value ?? ''));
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
        setDraft(String(value ?? ''));
        setEditing(true);
      }}
    >
      {value != null && value !== '' ? String(value) : <span className="text-muted-foreground">&nbsp;</span>}
    </div>
  );
}
