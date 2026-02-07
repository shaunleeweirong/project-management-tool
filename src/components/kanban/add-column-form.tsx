'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { usePageStore } from '@/stores/page-store';
import { Plus, X } from 'lucide-react';

const COLUMN_COLORS = ['#6b7280', '#3b82f6', '#22c55e', '#f97316', '#ef4444', '#8b5cf6', '#ec4899', '#eab308'];

interface AddColumnFormProps {
  pageId: string;
}

export function AddColumnForm({ pageId }: AddColumnFormProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [color, setColor] = useState(COLUMN_COLORS[0]);
  const addColumn = usePageStore((s) => s.addColumn);

  const handleSubmit = () => {
    const trimmed = title.trim();
    if (!trimmed) return;
    addColumn(pageId, { title: trimmed, color });
    setTitle('');
    setColor(COLUMN_COLORS[0]);
    setIsOpen(false);
  };

  if (!isOpen) {
    return (
      <div className="flex-shrink-0 w-72">
        <button
          onClick={() => setIsOpen(true)}
          className="flex w-full items-center gap-1 rounded-lg border border-dashed border-border px-3 py-2 text-sm text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
        >
          <Plus className="h-4 w-4" />
          Add column
        </button>
      </div>
    );
  }

  return (
    <div className="flex-shrink-0 w-72 rounded-lg border bg-card p-3 space-y-3">
      <Input
        autoFocus
        placeholder="Column title..."
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') handleSubmit();
          if (e.key === 'Escape') {
            setTitle('');
            setIsOpen(false);
          }
        }}
      />
      <div className="flex items-center gap-1.5">
        {COLUMN_COLORS.map((c) => (
          <button
            key={c}
            onClick={() => setColor(c)}
            className="h-5 w-5 rounded-full transition-transform"
            style={{
              backgroundColor: c,
              transform: color === c ? 'scale(1.25)' : 'scale(1)',
              outline: color === c ? '2px solid currentColor' : 'none',
              outlineOffset: '2px',
            }}
          />
        ))}
      </div>
      <div className="flex items-center gap-1">
        <Button size="sm" onClick={handleSubmit}>
          Add column
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => {
            setTitle('');
            setIsOpen(false);
          }}
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
