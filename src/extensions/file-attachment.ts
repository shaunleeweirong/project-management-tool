import { Node } from '@tiptap/core';
import { ReactNodeViewRenderer } from '@tiptap/react';
import { FileAttachmentView } from '@/components/editor/file-attachment-view';

export const FileAttachment = Node.create({
  name: 'fileAttachment',
  group: 'block',
  atom: true,
  draggable: true,

  addAttributes() {
    return {
      src: { default: null },
      filename: { default: null },
      originalName: { default: null },
      mimeType: { default: null },
      size: { default: 0 },
      uploadId: { default: null },
    };
  },

  parseHTML() {
    return [{ tag: 'div[data-type="file-attachment"]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ['div', { 'data-type': 'file-attachment', ...HTMLAttributes }];
  },

  addNodeView() {
    return ReactNodeViewRenderer(FileAttachmentView);
  },
});
