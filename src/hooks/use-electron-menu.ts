'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useWorkspaceStore } from '@/stores/workspace-store';
import { useUIStore } from '@/stores/ui-store';
import { isElectron } from '@/lib/env';
import { PageType } from '@/types/workspace';

export function useElectronMenu() {
  const router = useRouter();
  const createPage = useWorkspaceStore((s) => s.createPage);
  const toggleSidebar = useUIStore((s) => s.toggleSidebar);
  const setSearchOpen = useUIStore((s) => s.setSearchOpen);

  useEffect(() => {
    if (!isElectron()) return;

    const unsubscribe = window.electronAPI!.menu.onMenuAction((action) => {
      const typeMap: Record<string, PageType> = {
        'new-document': 'document',
        'new-board': 'board',
        'new-table': 'table',
        'new-calendar': 'calendar',
      };

      if (typeMap[action]) {
        const id = createPage(typeMap[action]);
        router.push(`/workspace/${id}`);
      } else if (action === 'toggle-sidebar') {
        toggleSidebar();
      } else if (action === 'search') {
        setSearchOpen(true);
      }
    });

    return unsubscribe;
  }, [router, createPage, toggleSidebar, setSearchOpen]);
}
