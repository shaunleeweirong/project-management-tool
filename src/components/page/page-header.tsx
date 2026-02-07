'use client';

import { useState, useRef, useEffect, KeyboardEvent } from 'react';
import { Page } from '@/types/page';
import { usePageStore } from '@/stores/page-store';

export function PageHeader({ page }: { page: Page }) {
  const updatePageTitle = usePageStore((s) => s.updatePageTitle);
  const [title, setTitle] = useState(page.title);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setTitle(page.title);
  }, [page.title]);

  const handleBlur = () => {
    const trimmed = title.trim();
    if (trimmed && trimmed !== page.title) {
      updatePageTitle(page.id, trimmed);
    } else if (!trimmed) {
      setTitle(page.title);
    }
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Enter') {
      inputRef.current?.blur();
    }
  };

  return (
    <div className="mb-6">
      <div className="flex items-center gap-3 mb-2">
        <span className="text-4xl">{page.icon}</span>
      </div>
      <input
        ref={inputRef}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        className="w-full text-4xl font-bold bg-transparent border-none outline-none text-text-primary placeholder:text-text-muted"
        placeholder="Untitled"
      />
    </div>
  );
}
