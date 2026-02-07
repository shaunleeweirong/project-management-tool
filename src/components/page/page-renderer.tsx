'use client';

import { Page } from '@/types/page';
import { Editor } from '@/components/editor/editor';
import { KanbanBoard } from '@/components/kanban/kanban-board';
import { DataTable } from '@/components/table/data-table';
import { CalendarView } from '@/components/calendar/calendar-view';

function DocumentView({ page }: { page: Page }) {
  return <Editor pageId={page.id} initialContent={page.document?.content} />;
}

function BoardView({ page }: { page: Page }) {
  const board = page.board;
  if (!board) return null;
  return <KanbanBoard page={page} />;
}

function TableView({ page }: { page: Page }) {
  const table = page.table;
  if (!table) return null;
  return <DataTable page={page} />;
}

function CalendarViewWrapper({ page }: { page: Page }) {
  return <CalendarView page={page} />;
}

export function PageRenderer({ page }: { page: Page }) {
  switch (page.type) {
    case 'document':
      return <DocumentView page={page} />;
    case 'board':
      return <BoardView page={page} />;
    case 'table':
      return <TableView page={page} />;
    case 'calendar':
      return <CalendarViewWrapper page={page} />;
    default:
      return <div>Unknown page type</div>;
  }
}
