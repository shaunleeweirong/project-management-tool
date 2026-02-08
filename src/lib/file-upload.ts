import { isElectron } from './env';
import type { Editor } from '@tiptap/react';

export interface UploadResult {
  id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  url: string;
}

export const MAX_FILE_SIZE = 25 * 1024 * 1024; // 25 MB

export const ALLOWED_IMAGE_TYPES = [
  'image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml',
];

export const ALLOWED_FILE_TYPES = [
  ...ALLOWED_IMAGE_TYPES,
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'text/plain', 'text/csv', 'text/markdown',
  'application/zip', 'application/gzip',
];

export function isImageFile(file: File): boolean {
  return ALLOWED_IMAGE_TYPES.includes(file.type);
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export async function uploadFile(file: File): Promise<UploadResult> {
  if (file.size > MAX_FILE_SIZE) {
    throw new Error('File too large (max 25 MB)');
  }

  if (!ALLOWED_FILE_TYPES.includes(file.type)) {
    throw new Error('File type not allowed');
  }

  if (isElectron()) {
    const buffer = new Uint8Array(await file.arrayBuffer());
    return window.electronAPI!.files.upload(buffer, file.name, file.type);
  }

  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch('/api/uploads', { method: 'POST', body: formData });

  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.error || 'Upload failed');
  }

  return response.json();
}

export async function handleFileUpload(
  editor: Editor,
  file: File,
  insertPos?: number
) {
  try {
    const result = await uploadFile(file);

    if (isImageFile(file)) {
      const attrs = { src: result.url, alt: result.originalName, uploadId: result.id };
      if (insertPos !== undefined) {
        editor.chain().focus().insertContentAt(insertPos, {
          type: 'resizableImage',
          attrs,
        }).run();
      } else {
        editor.chain().focus().insertContent({
          type: 'resizableImage',
          attrs,
        }).run();
      }
    } else {
      const attrs = {
        src: result.url,
        filename: result.filename,
        originalName: result.originalName,
        mimeType: result.mimeType,
        size: result.size,
        uploadId: result.id,
      };
      if (insertPos !== undefined) {
        editor.chain().focus().insertContentAt(insertPos, {
          type: 'fileAttachment',
          attrs,
        }).run();
      } else {
        editor.chain().focus().insertContent({
          type: 'fileAttachment',
          attrs,
        }).run();
      }
    }
  } catch (error) {
    console.error('File upload failed:', error);
  }
}
