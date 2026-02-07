import { PageType } from './workspace';
import { BoardData } from './kanban';
import { TableData } from './table';
import { CalendarData } from './calendar';

export interface Page {
  id: string;
  title: string;
  icon: string;
  type: PageType;
  parentId: string | null;
  children: string[];
  createdAt: string;
  updatedAt: string;
  document?: DocumentData;
  board?: BoardData;
  table?: TableData;
  calendar?: CalendarData;
}

export interface DocumentData {
  content: Record<string, unknown>;
}
