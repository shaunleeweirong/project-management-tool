'use client';

import { useEffect } from 'react';
import { useUIStore } from '@/stores/ui-store';

export function useKeyboardShortcuts() {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;

      // Cmd+K / Ctrl+K — open search
      if (mod && e.key === 'k') {
        e.preventDefault();
        useUIStore.getState().setSearchOpen(true);
      }

      // Cmd+\ / Ctrl+\ — toggle sidebar
      if (mod && e.key === '\\') {
        e.preventDefault();
        useUIStore.getState().toggleSidebar();
      }
    };

    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, []);
}
