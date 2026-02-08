'use client';

import { useState, useEffect, useCallback, useRef, useLayoutEffect } from 'react';
import { Editor } from '@tiptap/react';
import {
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  ListChecks,
  Code,
  Quote,
  Minus,
  ImageIcon,
  Paperclip,
  type LucideIcon,
} from 'lucide-react';
import { handleFileUpload, ALLOWED_IMAGE_TYPES, ALLOWED_FILE_TYPES } from '@/lib/file-upload';

interface SlashCommandItem {
  title: string;
  description: string;
  icon: LucideIcon;
  command: (editor: Editor) => void;
}

function openFilePicker(editor: Editor, accept: string) {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = accept;
  input.onchange = () => {
    const file = input.files?.[0];
    if (file) {
      handleFileUpload(editor, file);
    }
  };
  input.click();
}

const SLASH_COMMANDS: SlashCommandItem[] = [
  {
    title: 'Heading 1',
    description: 'Large heading',
    icon: Heading1,
    command: (editor) => editor.chain().focus().toggleHeading({ level: 1 }).run(),
  },
  {
    title: 'Heading 2',
    description: 'Medium heading',
    icon: Heading2,
    command: (editor) => editor.chain().focus().toggleHeading({ level: 2 }).run(),
  },
  {
    title: 'Heading 3',
    description: 'Small heading',
    icon: Heading3,
    command: (editor) => editor.chain().focus().toggleHeading({ level: 3 }).run(),
  },
  {
    title: 'Bullet List',
    description: 'Unordered list',
    icon: List,
    command: (editor) => editor.chain().focus().toggleBulletList().run(),
  },
  {
    title: 'Numbered List',
    description: 'Ordered list',
    icon: ListOrdered,
    command: (editor) => editor.chain().focus().toggleOrderedList().run(),
  },
  {
    title: 'Task List',
    description: 'List with checkboxes',
    icon: ListChecks,
    command: (editor) => editor.chain().focus().toggleTaskList().run(),
  },
  {
    title: 'Code Block',
    description: 'Code snippet',
    icon: Code,
    command: (editor) => editor.chain().focus().toggleCodeBlock().run(),
  },
  {
    title: 'Quote',
    description: 'Block quote',
    icon: Quote,
    command: (editor) => editor.chain().focus().toggleBlockquote().run(),
  },
  {
    title: 'Divider',
    description: 'Horizontal rule',
    icon: Minus,
    command: (editor) => editor.chain().focus().setHorizontalRule().run(),
  },
  {
    title: 'Image',
    description: 'Upload an image',
    icon: ImageIcon,
    command: (editor) => openFilePicker(editor, ALLOWED_IMAGE_TYPES.join(',')),
  },
  {
    title: 'File',
    description: 'Attach a file',
    icon: Paperclip,
    command: (editor) => openFilePicker(editor, ALLOWED_FILE_TYPES.join(',')),
  },
];

interface SlashCommandMenuProps {
  editor: Editor;
}

export function SlashCommandMenu({ editor }: SlashCommandMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const slashPosRef = useRef<number | null>(null);
  const isOpenRef = useRef(false);

  // Keep the ref in sync with state so DOM event handlers can read the latest value
  isOpenRef.current = isOpen;

  const filteredItems = SLASH_COMMANDS.filter(
    (item) =>
      item.title.toLowerCase().includes(query.toLowerCase()) ||
      item.description.toLowerCase().includes(query.toLowerCase())
  );

  // Store filtered items in a ref so event handlers always get the latest
  const filteredRef = useRef(filteredItems);
  filteredRef.current = filteredItems;
  const selectedRef = useRef(selectedIndex);
  selectedRef.current = selectedIndex;

  const close = useCallback(() => {
    setIsOpen(false);
    setQuery('');
    setSelectedIndex(0);
    setPosition(null);
    slashPosRef.current = null;
  }, []);

  const closeRef = useRef(close);
  closeRef.current = close;

  const executeCommand = useCallback(
    (item: SlashCommandItem) => {
      if (slashPosRef.current !== null) {
        const { state } = editor;
        const from = slashPosRef.current;
        const to = state.selection.from;
        editor.chain().focus().deleteRange({ from, to }).run();
      }
      item.command(editor);
      close();
    },
    [editor, close]
  );

  const executeRef = useRef(executeCommand);
  executeRef.current = executeCommand;

  const updatePosition = useCallback(() => {
    const { view } = editor;
    const { from } = view.state.selection;
    const coords = view.coordsAtPos(from);
    const editorRect = view.dom.closest('.editor-wrapper')?.getBoundingClientRect();
    if (!editorRect) return;

    setPosition({
      top: coords.bottom - editorRect.top + 4,
      left: coords.left - editorRect.left,
    });
  }, [editor]);

  // Keyboard handler on the editor DOM element
  useEffect(() => {
    const dom = editor.view.dom;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (!isOpenRef.current) return;

      if (event.key === 'ArrowDown') {
        event.preventDefault();
        setSelectedIndex((prev) =>
          filteredRef.current.length > 0 ? (prev + 1) % filteredRef.current.length : 0
        );
        return;
      }
      if (event.key === 'ArrowUp') {
        event.preventDefault();
        setSelectedIndex((prev) =>
          filteredRef.current.length > 0
            ? (prev - 1 + filteredRef.current.length) % filteredRef.current.length
            : 0
        );
        return;
      }
      if (event.key === 'Enter') {
        event.preventDefault();
        const items = filteredRef.current;
        const idx = selectedRef.current;
        if (items[idx]) {
          executeRef.current(items[idx]);
        }
        return;
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        closeRef.current();
        return;
      }
    };

    dom.addEventListener('keydown', handleKeyDown, true);
    return () => dom.removeEventListener('keydown', handleKeyDown, true);
  }, [editor]);

  // Listen for editor updates to detect "/" typed and track the query
  useEffect(() => {
    if (!editor) return;

    const handleUpdate = () => {
      if (!isOpenRef.current) return;

      const { state } = editor;
      const { from } = state.selection;
      const slashFrom = slashPosRef.current;

      if (slashFrom !== null) {
        if (from < slashFrom) {
          close();
          return;
        }
        const text = state.doc.textBetween(slashFrom, from, '\0');
        if (text.includes(' ') || text.includes('\n')) {
          close();
          return;
        }
        setQuery(text.slice(1));
        setSelectedIndex(0);
        updatePosition();
      }
    };

    const handleTransaction = () => {
      if (isOpenRef.current) return;

      const { state } = editor;
      const { from } = state.selection;

      const textBefore = state.doc.textBetween(Math.max(0, from - 1), from, '\0');
      if (textBefore === '/') {
        const charBeforeSlash = from > 1 ? state.doc.textBetween(from - 2, from - 1, '\0') : '';
        if (charBeforeSlash === '' || charBeforeSlash === ' ' || charBeforeSlash === '\0') {
          slashPosRef.current = from - 1;
          setIsOpen(true);
          setQuery('');
          setSelectedIndex(0);
          updatePosition();
        }
      }
    };

    editor.on('update', handleUpdate);
    editor.on('transaction', handleTransaction);

    return () => {
      editor.off('update', handleUpdate);
      editor.off('transaction', handleTransaction);
    };
  }, [editor, close, updatePosition]);

  // Close if user clicks outside
  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        close();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, close]);

  // Scroll selected item into view
  useLayoutEffect(() => {
    if (!isOpen || !menuRef.current) return;
    const selected = menuRef.current.querySelector('[data-selected="true"]');
    selected?.scrollIntoView({ block: 'nearest' });
  }, [selectedIndex, isOpen]);

  if (!isOpen || !position || filteredItems.length === 0) return null;

  return (
    <div
      ref={menuRef}
      className="absolute z-50 w-56 overflow-hidden rounded-lg border border-border-color bg-surface shadow-lg"
      style={{ top: position.top, left: position.left }}
    >
      <div className="max-h-64 overflow-y-auto p-1">
        {filteredItems.map((item, index) => (
          <button
            key={item.title}
            data-selected={index === selectedIndex}
            className={`flex w-full items-center gap-3 rounded-md px-2 py-1.5 text-left text-sm transition-colors ${
              index === selectedIndex
                ? 'bg-surface-hover text-text-primary'
                : 'text-text-secondary hover:bg-surface-hover'
            }`}
            onClick={() => executeCommand(item)}
            onMouseEnter={() => setSelectedIndex(index)}
          >
            <div className="flex size-8 shrink-0 items-center justify-center rounded-md border border-border-color bg-background">
              <item.icon className="size-4" />
            </div>
            <div>
              <div className="font-medium text-text-primary">{item.title}</div>
              <div className="text-xs text-text-muted">{item.description}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
