import type { StateStorage } from 'zustand/middleware';
import { isElectron } from './env';

/**
 * Storage adapter for Zustand persist middleware.
 * In Electron: uses IPC to persist data via electron-store (filesystem).
 * In browser: falls back to localStorage.
 */
export const storageAdapter: StateStorage = {
  getItem: async (name: string): Promise<string | null> => {
    if (isElectron()) {
      const value = await window.electronAPI!.store.get(name);
      return value != null ? JSON.stringify(value) : null;
    }
    return localStorage.getItem(name);
  },

  setItem: async (name: string, value: string): Promise<void> => {
    if (isElectron()) {
      // electron-store stores structured data; parse the JSON string
      const parsed = JSON.parse(value);
      await window.electronAPI!.store.set(name, parsed);
      return;
    }
    localStorage.setItem(name, value);
  },

  removeItem: async (name: string): Promise<void> => {
    if (isElectron()) {
      await window.electronAPI!.store.delete(name);
      return;
    }
    localStorage.removeItem(name);
  },
};
