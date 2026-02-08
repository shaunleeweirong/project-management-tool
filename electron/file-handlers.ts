import { ipcMain, app } from 'electron';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const MAX_FILE_SIZE = 25 * 1024 * 1024; // 25 MB

const ALLOWED_TYPES = new Set([
  'image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'text/plain', 'text/csv', 'text/markdown',
  'application/zip', 'application/gzip',
]);

function getUploadsDir(): string {
  return path.join(app.getPath('userData'), 'uploads');
}

export function registerFileHandlers() {
  ipcMain.handle(
    'file:upload',
    (_event, { buffer, name, mimeType }: { buffer: Uint8Array; name: string; mimeType: string }) => {
      if (buffer.length > MAX_FILE_SIZE) {
        throw new Error('File too large (max 25 MB)');
      }

      if (!ALLOWED_TYPES.has(mimeType)) {
        throw new Error('File type not allowed');
      }

      const id = crypto.randomUUID();
      const safeName = name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const dir = path.join(getUploadsDir(), id);

      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, safeName), Buffer.from(buffer));

      return {
        id,
        filename: safeName,
        originalName: name,
        mimeType,
        size: buffer.length,
        url: `pm-file://${id}/${safeName}`,
      };
    }
  );

  ipcMain.handle(
    'file:get-url',
    (_event, { id, filename }: { id: string; filename: string }) => {
      return `pm-file://${id}/${filename}`;
    }
  );
}

export function getFileFromProtocol(id: string, filename: string): string | null {
  const filePath = path.join(getUploadsDir(), id, filename);
  const resolved = path.resolve(filePath);
  if (!resolved.startsWith(getUploadsDir())) return null;
  if (!fs.existsSync(filePath)) return null;
  return resolved;
}
