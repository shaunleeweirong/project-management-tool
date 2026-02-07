'use client';

import { Editor } from '@tiptap/react';
import { BubbleMenu as TiptapBubbleMenu } from '@tiptap/react/menus';
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Code,
  Link,
  Highlighter,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCallback, useState } from 'react';

interface BubbleMenuProps {
  editor: Editor;
}

export function BubbleMenu({ editor }: BubbleMenuProps) {
  const [isEditingLink, setIsEditingLink] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');

  const setLink = useCallback(() => {
    if (linkUrl.trim()) {
      const url = linkUrl.match(/^https?:\/\//) ? linkUrl : `https://${linkUrl}`;
      editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
    } else {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
    }
    setIsEditingLink(false);
    setLinkUrl('');
  }, [editor, linkUrl]);

  const toggleLink = useCallback(() => {
    if (editor.isActive('link')) {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      return;
    }
    const previousUrl = editor.getAttributes('link').href || '';
    setLinkUrl(previousUrl);
    setIsEditingLink(true);
  }, [editor]);

  const items = [
    {
      icon: Bold,
      title: 'Bold',
      action: () => editor.chain().focus().toggleBold().run(),
      isActive: () => editor.isActive('bold'),
    },
    {
      icon: Italic,
      title: 'Italic',
      action: () => editor.chain().focus().toggleItalic().run(),
      isActive: () => editor.isActive('italic'),
    },
    {
      icon: Underline,
      title: 'Underline',
      action: () => editor.chain().focus().toggleUnderline().run(),
      isActive: () => editor.isActive('underline'),
    },
    {
      icon: Strikethrough,
      title: 'Strikethrough',
      action: () => editor.chain().focus().toggleStrike().run(),
      isActive: () => editor.isActive('strike'),
    },
    {
      icon: Code,
      title: 'Code',
      action: () => editor.chain().focus().toggleCode().run(),
      isActive: () => editor.isActive('code'),
    },
    {
      icon: Link,
      title: 'Link',
      action: toggleLink,
      isActive: () => editor.isActive('link'),
    },
    {
      icon: Highlighter,
      title: 'Highlight',
      action: () => editor.chain().focus().toggleHighlight().run(),
      isActive: () => editor.isActive('highlight'),
    },
  ];

  return (
    <TiptapBubbleMenu
      editor={editor}
      options={{ placement: 'top', offset: 8 }}
      className="flex items-center gap-0.5 rounded-lg border border-border-color bg-surface p-1 shadow-lg"
    >
      {isEditingLink ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setLink();
          }}
          className="flex items-center gap-1"
        >
          <input
            type="text"
            placeholder="Enter URL..."
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            className="h-7 w-48 rounded border border-border-color bg-transparent px-2 text-xs text-text-primary outline-none placeholder:text-text-muted"
            autoFocus
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                setIsEditingLink(false);
                setLinkUrl('');
                editor.commands.focus();
              }
            }}
          />
          <Button
            type="submit"
            variant="ghost"
            size="icon-xs"
            className="text-text-secondary hover:text-text-primary"
          >
            <Link className="size-3" />
          </Button>
        </form>
      ) : (
        items.map((item) => (
          <Button
            key={item.title}
            variant="ghost"
            size="icon-xs"
            onClick={item.action}
            className={
              item.isActive()
                ? 'bg-accent/15 text-accent'
                : 'text-text-secondary hover:text-text-primary'
            }
            title={item.title}
          >
            <item.icon className="size-3.5" />
          </Button>
        ))
      )}
    </TiptapBubbleMenu>
  );
}
