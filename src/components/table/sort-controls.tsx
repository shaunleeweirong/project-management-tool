'use client';

import { Sort, TableColumn } from '@/types/table';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Plus, X, ArrowUp, ArrowDown } from 'lucide-react';
import { generateId } from '@/lib/id';

interface SortControlsProps {
  sorts: Sort[];
  columns: TableColumn[];
  onChange: (sorts: Sort[]) => void;
}

export function SortControls({ sorts, columns, onChange }: SortControlsProps) {
  const addSort = () => {
    if (columns.length === 0) return;
    onChange([
      ...sorts,
      { id: generateId(), columnId: columns[0].id, direction: 'asc' },
    ]);
  };

  const updateSort = (id: string, updates: Partial<Sort>) => {
    onChange(sorts.map((s) => (s.id === id ? { ...s, ...updates } : s)));
  };

  const removeSort = (id: string) => {
    onChange(sorts.filter((s) => s.id !== id));
  };

  return (
    <div className="space-y-2">
      {sorts.map((sort) => (
        <div key={sort.id} className="flex items-center gap-2">
          <Select
            value={sort.columnId}
            onValueChange={(val) => updateSort(sort.id, { columnId: val })}
          >
            <SelectTrigger size="sm" className="w-[140px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {columns.map((col) => (
                <SelectItem key={col.id} value={col.id}>
                  {col.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              updateSort(sort.id, {
                direction: sort.direction === 'asc' ? 'desc' : 'asc',
              })
            }
            className="gap-1.5"
          >
            {sort.direction === 'asc' ? (
              <>
                <ArrowUp className="size-3" />
                Ascending
              </>
            ) : (
              <>
                <ArrowDown className="size-3" />
                Descending
              </>
            )}
          </Button>

          <Button
            variant="ghost"
            size="icon-xs"
            onClick={() => removeSort(sort.id)}
          >
            <X className="size-3" />
          </Button>
        </div>
      ))}
      <Button variant="ghost" size="sm" onClick={addSort} className="text-muted-foreground">
        <Plus className="size-3.5" />
        Add sort
      </Button>
    </div>
  );
}
