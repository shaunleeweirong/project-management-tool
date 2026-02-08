'use client';

import { useEffect } from 'react';
import { isElectron } from '@/lib/env';

export function ElectronBodyClass() {
  useEffect(() => {
    if (isElectron()) {
      document.body.classList.add('electron-app');
    }
  }, []);

  return null;
}
