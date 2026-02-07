import { Page } from '@/types/page';

export function extractTextFromTipTap(doc: Record<string, unknown>): string {
  const parts: string[] = [];

  function walk(node: Record<string, unknown>) {
    if (typeof node.text === 'string') {
      parts.push(node.text);
    }
    if (Array.isArray(node.content)) {
      for (const child of node.content) {
        walk(child as Record<string, unknown>);
      }
    }
  }

  walk(doc);
  return parts.join(' ');
}

export function extractPageContent(page: Page): string {
  const parts: string[] = [];

  switch (page.type) {
    case 'document':
      if (page.document?.content) {
        parts.push(extractTextFromTipTap(page.document.content));
      }
      break;

    case 'board':
      if (page.board) {
        for (const card of Object.values(page.board.cards)) {
          if (card.title) parts.push(card.title);
          if (card.description) parts.push(card.description);
          for (const item of card.checklist) {
            if (item.text) parts.push(item.text);
          }
        }
      }
      break;

    case 'table':
      if (page.table) {
        for (const row of page.table.rows) {
          for (const value of Object.values(row.cells)) {
            if (value != null) parts.push(String(value));
          }
        }
      }
      break;

    case 'calendar':
      if (page.calendar) {
        for (const event of page.calendar.events) {
          if (event.title) parts.push(event.title);
          if (event.description) parts.push(event.description);
        }
      }
      break;
  }

  return parts.join(' ');
}

export function buildExcerpt(text: string, query: string): string {
  if (!text || !query) return '';

  const lower = text.toLowerCase();
  const idx = lower.indexOf(query.toLowerCase());
  if (idx === -1) return '';

  const windowSize = 100;
  const half = Math.floor(windowSize / 2);
  const start = Math.max(0, idx - half);
  const end = Math.min(text.length, idx + query.length + half);

  let excerpt = text.slice(start, end).trim();
  if (start > 0) excerpt = '...' + excerpt;
  if (end < text.length) excerpt = excerpt + '...';

  return excerpt;
}
