'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { usePageStore } from '@/stores/page-store';
import { Plus, X } from 'lucide-react';

interface AddCardFormProps {
  pageId: string;
  columnId: string;
}

export function AddCardForm({ pageId, columnId }: AddCardFormProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState('');
  const addCard = usePageStore((s) => s.addCard);

  const handleSubmit = () => {
    const trimmed = title.trim();
    if (!trimmed) return;
    addCard(pageId, columnId, {
      title: trimmed,
      description: '',
      labels: [],
      dueDate: null,
      checklist: [],
      priority: 'low',
    });
    setTitle('');
    setIsOpen(false);
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="flex w-full items-center gap-1 rounded-md px-2 py-1.5 text-sm text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
      >
        <Plus className="h-4 w-4" />
        Add a card
      </button>
    );
  }

  return (
    <div className="space-y-2">
      <Input
        autoFocus
        placeholder="Enter a title..."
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
      <div className="flex items-center gap-1">
        <Button size="sm" onClick={handleSubmit}>
          Add card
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
