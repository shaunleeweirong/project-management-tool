'use client';

import { NodeViewWrapper } from '@tiptap/react';
import type { NodeViewProps } from '@tiptap/react';
import {
  FileText,
  FileSpreadsheet,
  FileImage,
  File as FileIcon,
  Presentation,
  Download,
  Archive,
  FileCode,
} from 'lucide-react';
import { formatFileSize } from '@/lib/file-upload';

function getFileIcon(mimeType: string) {
  if (mimeType?.startsWith('image/')) return FileImage;
  if (mimeType?.includes('pdf')) return FileText;
  if (mimeType?.includes('word') || mimeType?.includes('document')) return FileText;
  if (mimeType?.includes('sheet') || mimeType?.includes('excel') || mimeType?.includes('csv')) return FileSpreadsheet;
  if (mimeType?.includes('presentation') || mimeType?.includes('powerpoint')) return Presentation;
  if (mimeType?.includes('zip') || mimeType?.includes('gzip')) return Archive;
  if (mimeType?.includes('text/') || mimeType?.includes('markdown')) return FileCode;
  return FileIcon;
}

export function FileAttachmentView({ node, selected }: NodeViewProps) {
  const { src, originalName, mimeType, size } = node.attrs;
  const Icon = getFileIcon(mimeType);

  return (
    <NodeViewWrapper data-drag-handle>
      <div
        className={`file-attachment-card ${selected ? 'selected' : ''}`}
        data-type="file-attachment"
      >
        <div className="file-attachment-icon">
          <Icon size={20} />
        </div>
        <div className="file-attachment-info">
          <span className="file-attachment-name">{originalName || 'Unknown file'}</span>
          <span className="file-attachment-size">{formatFileSize(size || 0)}</span>
        </div>
        <a
          href={src}
          download={originalName}
          className="file-attachment-download"
          onClick={(e) => e.stopPropagation()}
        >
          <Download size={16} />
        </a>
      </div>
    </NodeViewWrapper>
  );
}
