export interface BoardData {
  columns: KanbanColumn[];
  cards: Record<string, KanbanCard>;
  cardOrder: Record<string, string[]>; // columnId -> cardId[]
}

export interface KanbanColumn {
  id: string;
  title: string;
  color: string;
}

export interface KanbanCard {
  id: string;
  title: string;
  description: string;
  columnId: string;
  labels: Label[];
  dueDate: string | null;
  checklist: ChecklistItem[];
  priority: Priority;
  createdAt: string;
}

export interface Label {
  id: string;
  text: string;
  color: string;
}

export interface ChecklistItem {
  id: string;
  text: string;
  completed: boolean;
}

export type Priority = 'low' | 'medium' | 'high' | 'urgent';
