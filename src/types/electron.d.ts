interface ElectronStoreAPI {
  get: (key: string) => Promise<unknown>;
  set: (key: string, value: unknown) => Promise<void>;
  delete: (key: string) => Promise<void>;
}

interface ElectronAuthAPI {
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
  getSession: () => Promise<{
    user?: { name?: string; email?: string; image?: string };
    error?: string;
  } | null>;
  onSessionChange: (
    callback: (
      session: {
        user?: { name?: string; email?: string; image?: string };
        error?: string;
      } | null
    ) => void
  ) => () => void;
}

interface ElectronCalendarAPI {
  getEvents: (
    timeMin: string,
    timeMax: string
  ) => Promise<{ events: unknown[]; error?: string }>;
}

interface ElectronMenuAPI {
  onMenuAction: (callback: (action: string) => void) => () => void;
}

interface ElectronFilesAPI {
  upload: (buffer: Uint8Array, name: string, mimeType: string) => Promise<{
    id: string; filename: string; originalName: string;
    mimeType: string; size: number; url: string;
  }>;
  getUrl: (id: string, filename: string) => Promise<string>;
}

interface ElectronAppAPI {
  getVersion: () => Promise<string>;
  platform: string;
}

interface ElectronAPI {
  store: ElectronStoreAPI;
  auth: ElectronAuthAPI;
  calendar: ElectronCalendarAPI;
  menu: ElectronMenuAPI;
  files: ElectronFilesAPI;
  app: ElectronAppAPI;
}

interface Window {
  electronAPI?: ElectronAPI;
}
