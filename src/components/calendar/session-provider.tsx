'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { SessionProvider } from 'next-auth/react';
import { isElectron } from '@/lib/env';

export function AuthSessionProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [electron, setElectron] = useState(false);

  useEffect(() => {
    setElectron(isElectron());
  }, []);

  // Skip NextAuth SessionProvider in Electron (auth is handled via IPC)
  if (electron) {
    return <>{children}</>;
  }

  return <SessionProvider>{children}</SessionProvider>;
}
