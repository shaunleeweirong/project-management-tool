'use client';

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from 'react';
import { isElectron } from './env';

interface AuthSession {
  user?: {
    name?: string;
    email?: string;
    image?: string;
  };
  error?: string;
}

interface AuthContextValue {
  session: AuthSession | null;
  status: 'loading' | 'authenticated' | 'unauthenticated';
  signIn: () => void;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextValue>({
  session: null,
  status: 'loading',
  signIn: () => {},
  signOut: () => {},
});

export function useAuth(): AuthContextValue {
  return useContext(AuthContext);
}

/**
 * Electron-native auth provider.
 * Uses IPC to communicate with main process OAuth flow.
 */
function ElectronAuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [status, setStatus] = useState<'loading' | 'authenticated' | 'unauthenticated'>('loading');

  useEffect(() => {
    // Fetch initial session
    window.electronAPI!.auth.getSession().then((sess) => {
      setSession(sess);
      setStatus(sess?.user ? 'authenticated' : 'unauthenticated');
    });

    // Listen for session changes from main process
    const unsubscribe = window.electronAPI!.auth.onSessionChange((sess) => {
      setSession(sess);
      setStatus(sess?.user ? 'authenticated' : 'unauthenticated');
    });

    return unsubscribe;
  }, []);

  const signIn = useCallback(() => {
    window.electronAPI!.auth.signIn().catch(console.error);
  }, []);

  const signOut = useCallback(() => {
    window.electronAPI!.auth.signOut().catch(console.error);
  }, []);

  return (
    <AuthContext.Provider value={{ session, status, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

/**
 * Browser auth provider.
 * Delegates to NextAuth's SessionProvider/useSession under the hood.
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
function BrowserAuthProvider({ children }: { children: ReactNode }) {
  const [nextAuthLoaded, setNextAuthLoaded] = useState(false);
  const [nextAuthModule, setNextAuthModule] = useState<{
    useSession: any;
    signIn: any;
    signOut: any;
  } | null>(null);

  // Dynamically import next-auth/react to avoid bundling issues in Electron
  useEffect(() => {
    import('next-auth/react').then((mod) => {
      setNextAuthModule({
        useSession: mod.useSession,
        signIn: mod.signIn,
        signOut: mod.signOut,
      });
      setNextAuthLoaded(true);
    });
  }, []);

  if (!nextAuthLoaded || !nextAuthModule) {
    return (
      <AuthContext.Provider
        value={{
          session: null,
          status: 'loading',
          signIn: () => {},
          signOut: () => {},
        }}
      >
        {children}
      </AuthContext.Provider>
    );
  }

  return (
    <BrowserAuthInner module={nextAuthModule}>
      {children}
    </BrowserAuthInner>
  );
}

function BrowserAuthInner({
  children,
  module,
}: {
  children: ReactNode;
  module: {
    useSession: any;
    signIn: any;
    signOut: any;
  };
}) {
  const { data, status: nextAuthStatus } = module.useSession();

  const status =
    nextAuthStatus === 'authenticated'
      ? 'authenticated'
      : nextAuthStatus === 'unauthenticated'
        ? 'unauthenticated'
        : 'loading';

  const signIn = useCallback(() => {
    module.signIn('google');
  }, [module]);

  const signOut = useCallback(() => {
    module.signOut();
  }, [module]);

  return (
    <AuthContext.Provider
      value={{
        session: data as AuthSession | null,
        status: status as 'loading' | 'authenticated' | 'unauthenticated',
        signIn,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
/* eslint-enable @typescript-eslint/no-explicit-any */

/**
 * Universal auth provider.
 * Picks the right implementation based on runtime environment.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [electron, setElectron] = useState<boolean | null>(null);

  useEffect(() => {
    setElectron(isElectron());
  }, []);

  // Still detecting environment
  if (electron === null) {
    return (
      <AuthContext.Provider
        value={{ session: null, status: 'loading', signIn: () => {}, signOut: () => {} }}
      >
        {children}
      </AuthContext.Provider>
    );
  }

  if (electron) {
    return <ElectronAuthProvider>{children}</ElectronAuthProvider>;
  }

  return <BrowserAuthProvider>{children}</BrowserAuthProvider>;
}
