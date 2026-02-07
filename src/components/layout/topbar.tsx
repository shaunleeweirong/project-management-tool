'use client';

import { usePageStore } from '@/stores/page-store';
import { useWorkspaceStore } from '@/stores/workspace-store';
import { ThemeToggle } from './theme-toggle';
import { Separator } from '@/components/ui/separator';
import { ChevronRight } from 'lucide-react';

export function Topbar() {
  const currentPageId = useWorkspaceStore((s) => s.currentPageId);
  const page = usePageStore((s) => currentPageId ? s.pages[currentPageId] : null);

  return (
    <div className="flex items-center justify-between px-4 py-2 border-b border-border bg-background/80 backdrop-blur-sm">
      <div className="flex items-center gap-1 text-sm text-muted-foreground">
        <span>Workspace</span>
        {page && (
          <>
            <ChevronRight className="size-3.5" />
            <span className="flex items-center gap-1.5 text-foreground font-medium">
              <span>{page.icon}</span>
              <span>{page.title}</span>
            </span>
          </>
        )}
      </div>
      <div className="flex items-center gap-1">
        <ThemeToggle />
      </div>
    </div>
  );
}
