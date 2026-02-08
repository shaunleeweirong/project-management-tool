'use client';

import { useEffect, useState } from 'react';
import { Sidebar } from '@/components/layout/sidebar';
import { SearchDialog } from '@/components/search/search-dialog';
import { useKeyboardShortcuts } from '@/hooks/use-keyboard-shortcuts';
import { useElectronMenu } from '@/hooks/use-electron-menu';
import { seedSampleData } from '@/lib/sample-data';

export default function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);

  useKeyboardShortcuts();
  useElectronMenu();

  useEffect(() => {
    setMounted(true);
    seedSampleData();
  }, []);

  if (!mounted) {
    return (
      <div className="flex h-screen bg-background">
        <div className="w-[260px] h-screen bg-sidebar-bg border-r border-border-color" />
        <main className="flex-1" />
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <main className="flex-1 overflow-auto">{children}</main>
      <SearchDialog />
    </div>
  );
}
