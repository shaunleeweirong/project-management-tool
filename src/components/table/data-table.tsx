'use client';

import { useMemo, useCallback } from 'react';
import { Page } from '@/types/page';
import { TableRow, TableColumn, Filter, Sort, CellValue, ColumnType } from '@/types/table';
import { usePageStore } from '@/stores/page-store';
import { Button } from '@/components/ui/button';
import { TableHeader } from '@/components/table/table-header';
import { TextCell } from '@/components/table/cells/text-cell';
import { NumberCell } from '@/components/table/cells/number-cell';
import { SelectCell } from '@/components/table/cells/select-cell';
import { DateCell } from '@/components/table/cells/date-cell';
import { CheckboxCell } from '@/components/table/cells/checkbox-cell';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreHorizontal, Plus, Trash2 } from 'lucide-react';

function applyFiltersAndSorts(
  rows: TableRow[],
  columns: TableColumn[],
  filters: Filter[],
  sorts: Sort[]
): TableRow[] {
  let filtered = rows.filter((row) => {
    return filters.every((filter) => {
      const value = row.cells[filter.columnId];
      const column = columns.find((c) => c.id === filter.columnId);
      if (!column) return true;

      switch (filter.operator) {
        case 'equals':
          return String(value ?? '') === filter.value;
        case 'not_equals':
          return String(value ?? '') !== filter.value;
        case 'contains':
          return String(value ?? '')
            .toLowerCase()
            .includes(filter.value.toLowerCase());
        case 'not_contains':
          return !String(value ?? '')
            .toLowerCase()
            .includes(filter.value.toLowerCase());
        case 'gt':
          return Number(value) > Number(filter.value);
        case 'lt':
          return Number(value) < Number(filter.value);
        case 'gte':
          return Number(value) >= Number(filter.value);
        case 'lte':
          return Number(value) <= Number(filter.value);
        case 'is_empty':
          return !value && value !== 0 && value !== false;
        case 'is_not_empty':
          return !!value || value === 0 || value === false;
        default:
          return true;
      }
    });
  });

  if (sorts.length > 0) {
    filtered.sort((a, b) => {
      for (const sort of sorts) {
        const aVal = a.cells[sort.columnId];
        const bVal = b.cells[sort.columnId];
        const cmp = String(aVal ?? '').localeCompare(String(bVal ?? ''), undefined, {
          numeric: true,
        });
        if (cmp !== 0) return sort.direction === 'asc' ? cmp : -cmp;
      }
      return 0;
    });
  }

  return filtered;
}

function CellRenderer({
  column,
  value,
  onChange,
}: {
  column: TableColumn;
  value: CellValue;
  onChange: (value: CellValue) => void;
}) {
  switch (column.type) {
    case 'text':
      return <TextCell value={value} onChange={onChange} />;
    case 'number':
      return <NumberCell value={value} onChange={onChange} />;
    case 'select':
      return (
        <SelectCell
          value={value}
          options={column.options || []}
          onChange={onChange}
        />
      );
    case 'date':
      return <DateCell value={value} onChange={onChange} />;
    case 'checkbox':
      return <CheckboxCell value={value} onChange={onChange} />;
    default:
      return <TextCell value={value} onChange={onChange} />;
  }
}

interface DataTableProps {
  page: Page;
}

export function DataTable({ page }: DataTableProps) {
  const table = page.table;
  const {
    addTableColumn,
    addTableRow,
    removeTableRow,
    removeTableColumn,
    updateCell,
    setFilters,
    setSorts,
  } = usePageStore();

  const columns = table?.columns ?? [];
  const rows = table?.rows ?? [];
  const filters = table?.filters ?? [];
  const sorts = table?.sorts ?? [];

  const displayRows = useMemo(
    () => applyFiltersAndSorts(rows, columns, filters, sorts),
    [rows, columns, filters, sorts]
  );

  const handleCellChange = useCallback(
    (rowId: string, columnId: string, value: CellValue) => {
      updateCell(page.id, rowId, columnId, value);
    },
    [page.id, updateCell]
  );

  const handleAddColumn = useCallback(
    (col: { name: string; type: ColumnType; options?: string[] }) => {
      addTableColumn(page.id, col);
    },
    [page.id, addTableColumn]
  );

  if (!table) return null;

  return (
    <div className="py-2">
      <TableHeader
        columns={columns}
        filters={filters}
        sorts={sorts}
        rowCount={displayRows.length}
        onFiltersChange={(f) => setFilters(page.id, f)}
        onSortsChange={(s) => setSorts(page.id, s)}
        onAddColumn={handleAddColumn}
      />

      <div className="overflow-x-auto border border-border rounded-md">
        <table className="w-full table-fixed border-collapse text-sm">
          <thead>
            <tr className="bg-muted/50">
              {columns.map((col) => (
                <th
                  key={col.id}
                  className="border-b border-r border-border last:border-r-0 px-2 py-1.5 text-left text-xs font-medium text-muted-foreground"
                  style={{ width: col.width ?? 180 }}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="truncate">{col.name}</span>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button className="opacity-0 group-hover:opacity-100 hover:opacity-100 focus:opacity-100 p-0.5 rounded hover:bg-accent transition-opacity">
                          <MoreHorizontal className="size-3" />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          className="text-destructive focus:text-destructive"
                          onClick={() => removeTableColumn(page.id, col.id)}
                        >
                          <Trash2 className="size-3.5 mr-2" />
                          Delete column
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </th>
              ))}
              <th className="border-b border-border w-10" />
            </tr>
          </thead>
          <tbody>
            {displayRows.map((row) => (
              <tr
                key={row.id}
                className="group hover:bg-muted/30 transition-colors"
              >
                {columns.map((col) => (
                  <td
                    key={col.id}
                    className="border-b border-r border-border last:border-r-0 p-0 align-top"
                  >
                    <CellRenderer
                      column={col}
                      value={row.cells[col.id] ?? null}
                      onChange={(val) => handleCellChange(row.id, col.id, val)}
                    />
                  </td>
                ))}
                <td className="border-b border-border p-0 w-10">
                  <div className="flex items-center justify-center h-full min-h-[32px] opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => removeTableRow(page.id, row.id)}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="size-3" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Button
        variant="ghost"
        size="sm"
        className="mt-1 text-muted-foreground w-full justify-start"
        onClick={() => addTableRow(page.id)}
      >
        <Plus className="size-3.5" />
        New row
      </Button>
    </div>
  );
}
