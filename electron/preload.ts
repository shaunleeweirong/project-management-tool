import { contextBridge, ipcRenderer } from 'electron';

const electronAPI = {
  store: {
    get: (key: string): Promise<unknown> =>
      ipcRenderer.invoke('store:get', key),
    set: (key: string, value: unknown): Promise<void> =>
      ipcRenderer.invoke('store:set', key, value),
    delete: (key: string): Promise<void> =>
      ipcRenderer.invoke('store:delete', key),
  },

  auth: {
    signIn: (): Promise<void> => ipcRenderer.invoke('auth:sign-in'),
    signOut: (): Promise<void> => ipcRenderer.invoke('auth:sign-out'),
    getSession: (): Promise<{
      user?: { name?: string; email?: string; image?: string };
      error?: string;
    } | null> => ipcRenderer.invoke('auth:get-session'),
    onSessionChange: (
      callback: (session: { user?: { name?: string; email?: string; image?: string }; error?: string } | null) => void
    ) => {
      const handler = (_event: Electron.IpcRendererEvent, session: unknown) =>
        callback(session as typeof session & null);
      ipcRenderer.on('auth:session-changed', handler);
      return () => {
        ipcRenderer.removeListener('auth:session-changed', handler);
      };
    },
  },

  calendar: {
    getEvents: (
      timeMin: string,
      timeMax: string
    ): Promise<{ events: unknown[]; error?: string }> =>
      ipcRenderer.invoke('calendar:get-events', timeMin, timeMax),
  },

  menu: {
    onMenuAction: (callback: (action: string) => void) => {
      const handler = (_event: Electron.IpcRendererEvent, action: string) =>
        callback(action);
      ipcRenderer.on('menu:action', handler);
      return () => {
        ipcRenderer.removeListener('menu:action', handler);
      };
    },
  },

  files: {
    upload: (buffer: Uint8Array, name: string, mimeType: string): Promise<{
      id: string; filename: string; originalName: string;
      mimeType: string; size: number; url: string;
    }> => ipcRenderer.invoke('file:upload', { buffer, name, mimeType }),
    getUrl: (id: string, filename: string): Promise<string> =>
      ipcRenderer.invoke('file:get-url', { id, filename }),
  },

  app: {
    getVersion: (): Promise<string> => ipcRenderer.invoke('app:get-version'),
    platform: process.platform,
  },
};

contextBridge.exposeInMainWorld('electronAPI', electronAPI);
