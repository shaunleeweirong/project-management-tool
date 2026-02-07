'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useWorkspaceStore } from '@/stores/workspace-store';
import { FileText, LayoutGrid, Table, Calendar } from 'lucide-react';
import { PageType } from '@/types/workspace';

const pageTypes: { type: PageType; label: string; icon: typeof FileText; description: string }[] = [
  { type: 'document', label: 'Document', icon: FileText, description: 'Write and organize text with a rich editor' },
  { type: 'board', label: 'Board', icon: LayoutGrid, description: 'Kanban-style task management' },
  { type: 'table', label: 'Table', icon: Table, description: 'Structured data in rows and columns' },
  { type: 'calendar', label: 'Calendar', icon: Calendar, description: 'Track events and deadlines' },
];

export default function WorkspacePage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const createPage = useWorkspaceStore((s) => s.createPage);

  useEffect(() => { setMounted(true); }, []);

  if (!mounted) return null;

  return (
    <div className="flex flex-col items-center justify-center h-full p-8">
      <h1 className="text-2xl font-bold text-text-primary mb-2">Welcome to Project Manager</h1>
      <p className="text-text-secondary mb-8">Select a page from the sidebar, or create a new one below.</p>
      <div className="grid grid-cols-2 gap-4 max-w-lg w-full">
        {pageTypes.map(({ type, label, icon: Icon, description }) => (
          <button
            key={type}
            onClick={() => {
              const id = createPage(type);
              router.push(`/workspace/${id}`);
            }}
            className="flex flex-col items-start gap-2 p-4 rounded-xl border border-border-color hover:bg-surface-hover transition-colors text-left"
          >
            <Icon size={20} className="text-accent" />
            <span className="font-medium text-text-primary">{label}</span>
            <span className="text-xs text-text-muted">{description}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
