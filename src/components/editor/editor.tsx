'use client';

import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import TaskList from '@tiptap/extension-task-list';
import TaskItem from '@tiptap/extension-task-item';
import Highlight from '@tiptap/extension-highlight';
import LinkExtension from '@tiptap/extension-link';
import Underline from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';
import { TextStyle } from '@tiptap/extension-text-style';
import Color from '@tiptap/extension-color';
import { useRef, useCallback } from 'react';
import { usePageStore } from '@/stores/page-store';
import { ResizableImage } from '@/extensions/image';
import { FileAttachment } from '@/extensions/file-attachment';
import { handleFileUpload, ALLOWED_FILE_TYPES } from '@/lib/file-upload';
import { BubbleMenu } from './bubble-menu';
import { SlashCommandMenu } from './slash-command-menu';

interface EditorProps {
  pageId: string;
  initialContent?: Record<string, unknown>;
}

export function Editor({ pageId, initialContent }: EditorProps) {
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const editorRef = useRef<ReturnType<typeof useEditor>>(null);

  const saveContent = useCallback(
    (content: Record<string, unknown>) => {
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
      }
      saveTimerRef.current = setTimeout(() => {
        usePageStore.getState().updateDocumentContent(pageId, content);
      }, 400);
    },
    [pageId]
  );

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
      }),
      Placeholder.configure({
        placeholder: "Type '/' for commands...",
      }),
      TaskList,
      TaskItem.configure({
        nested: true,
      }),
      Highlight.configure({
        multicolor: false,
      }),
      LinkExtension.configure({
        openOnClick: false,
        autolink: true,
        defaultProtocol: 'https',
      }),
      Underline,
      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
      TextStyle,
      Color,
      ResizableImage,
      FileAttachment,
    ],
    content: initialContent && Object.keys(initialContent).length > 0
      ? initialContent
      : undefined,
    editorProps: {
      attributes: {
        class: 'prose-editor focus:outline-none',
      },
      handleDrop: (view, event, _slice, moved) => {
        if (moved || !event.dataTransfer?.files.length) return false;
        const file = event.dataTransfer.files[0];
        if (!ALLOWED_FILE_TYPES.includes(file.type)) return false;
        const ed = editorRef.current;
        if (!ed) return false;
        const pos = view.posAtCoords({ left: event.clientX, top: event.clientY });
        handleFileUpload(ed, file, pos?.pos);
        event.preventDefault();
        return true;
      },
      handlePaste: (_view, event) => {
        const items = event.clipboardData?.items;
        if (!items) return false;
        const ed = editorRef.current;
        if (!ed) return false;
        for (const item of items) {
          if (item.kind === 'file' && ALLOWED_FILE_TYPES.includes(item.type)) {
            const file = item.getAsFile();
            if (file) {
              handleFileUpload(ed, file);
              event.preventDefault();
              return true;
            }
          }
        }
        return false;
      },
    },
    onUpdate: ({ editor }) => {
      saveContent(editor.getJSON() as Record<string, unknown>);
    },
    immediatelyRender: false,
  });

  editorRef.current = editor;

  if (!editor) {
    return (
      <div className="py-4 text-text-muted">
        <p>Loading editor...</p>
      </div>
    );
  }

  return (
    <div className="editor-wrapper relative py-2">
      <BubbleMenu editor={editor} />
      <SlashCommandMenu editor={editor} />
      <EditorContent editor={editor} />
    </div>
  );
}
