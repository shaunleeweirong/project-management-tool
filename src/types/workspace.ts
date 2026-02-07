export interface WorkspaceItem {
  id: string;
  title: string;
  icon: string;
  type: PageType;
  parentId: string | null;
  children: string[];
  createdAt: string;
  updatedAt: string;
}

export type PageType = 'document' | 'board' | 'table' | 'calendar';
