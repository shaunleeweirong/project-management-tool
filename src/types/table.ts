export interface TableData {
  columns: TableColumn[];
  rows: TableRow[];
  filters: Filter[];
  sorts: Sort[];
}

export interface TableColumn {
  id: string;
  name: string;
  type: ColumnType;
  options?: string[]; // For select type
  width?: number;
}

export type ColumnType = 'text' | 'number' | 'select' | 'date' | 'checkbox';

export interface TableRow {
  id: string;
  cells: Record<string, CellValue>;
}

export type CellValue = string | number | boolean | null;

export interface Filter {
  id: string;
  columnId: string;
  operator: FilterOperator;
  value: string;
}

export type FilterOperator = 'equals' | 'not_equals' | 'contains' | 'not_contains' | 'gt' | 'lt' | 'gte' | 'lte' | 'is_empty' | 'is_not_empty';

export interface Sort {
  id: string;
  columnId: string;
  direction: 'asc' | 'desc';
}
