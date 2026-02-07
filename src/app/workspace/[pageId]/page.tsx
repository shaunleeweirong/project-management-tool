'use client';

import { use, useEffect, useState } from 'react';
import { usePageStore } from '@/stores/page-store';
import { useWorkspaceStore } from '@/stores/workspace-store';
import { PageRenderer } from '@/components/page/page-renderer';
import { PageHeader } from '@/components/page/page-header';
import { Topbar } from '@/components/layout/topbar';

export default function PageView({ params }: { params: Promise<{ pageId: string }> }) {
  const { pageId } = use(params);
  const [mounted, setMounted] = useState(false);
  const page = usePageStore((s) => s.pages[pageId]);
  const setCurrentPage = useWorkspaceStore((s) => s.setCurrentPage);

  useEffect(() => { setMounted(true); }, []);
  useEffect(() => { setCurrentPage(pageId); }, [pageId, setCurrentPage]);

  if (!mounted) {
    return (
      <div className="flex flex-col h-full">
        <div className="h-[41px] border-b border-border-color" />
        <div className="flex-1" />
      </div>
    );
  }

  if (!page) {
    return (
      <div className="flex flex-col h-full">
        <Topbar />
        <div className="flex-1 flex items-center justify-center">
          <p className="text-text-muted">Page not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <Topbar />
      <div className={`flex-1 overflow-auto ${page.type === 'board' ? 'p-4' : 'p-8 max-w-4xl mx-auto w-full'}`}>
        <PageHeader page={page} />
        <PageRenderer page={page} />
      </div>
    </div>
  );
}
