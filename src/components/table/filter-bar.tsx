'use client';

import { Filter, FilterOperator, TableColumn } from '@/types/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Plus, X } from 'lucide-react';
import { generateId } from '@/lib/id';

interface FilterBarProps {
  filters: Filter[];
  columns: TableColumn[];
  onChange: (filters: Filter[]) => void;
}

const operatorsByType: Record<string, { value: FilterOperator; label: string }[]> = {
  text: [
    { value: 'equals', label: 'equals' },
    { value: 'not_equals', label: 'not equals' },
    { value: 'contains', label: 'contains' },
    { value: 'not_contains', label: 'not contains' },
    { value: 'is_empty', label: 'is empty' },
    { value: 'is_not_empty', label: 'is not empty' },
  ],
  number: [
    { value: 'equals', label: '=' },
    { value: 'not_equals', label: '!=' },
    { value: 'gt', label: '>' },
    { value: 'lt', label: '<' },
    { value: 'gte', label: '>=' },
    { value: 'lte', label: '<=' },
  ],
  select: [
    { value: 'equals', label: 'is' },
    { value: 'not_equals', label: 'is not' },
  ],
  date: [
    { value: 'equals', label: 'is' },
    { value: 'not_equals', label: 'is not' },
    { value: 'gt', label: 'after' },
    { value: 'lt', label: 'before' },
  ],
  checkbox: [
    { value: 'equals', label: 'is' },
  ],
};

function getOperators(column: TableColumn | undefined) {
  if (!column) return operatorsByType.text;
  return operatorsByType[column.type] || operatorsByType.text;
}

function needsValueInput(operator: FilterOperator) {
  return operator !== 'is_empty' && operator !== 'is_not_empty';
}

export function FilterBar({ filters, columns, onChange }: FilterBarProps) {
  const addFilter = () => {
    if (columns.length === 0) return;
    const col = columns[0];
    const ops = getOperators(col);
    onChange([
      ...filters,
      { id: generateId(), columnId: col.id, operator: ops[0].value, value: '' },
    ]);
  };

  const updateFilter = (id: string, updates: Partial<Filter>) => {
    onChange(filters.map((f) => (f.id === id ? { ...f, ...updates } : f)));
  };

  const removeFilter = (id: string) => {
    onChange(filters.filter((f) => f.id !== id));
  };

  return (
    <div className="space-y-2">
      {filters.map((filter) => {
        const column = columns.find((c) => c.id === filter.columnId);
        const operators = getOperators(column);
        return (
          <div key={filter.id} className="flex items-center gap-2">
            <Select
              value={filter.columnId}
              onValueChange={(val) => {
                const newCol = columns.find((c) => c.id === val);
                const newOps = getOperators(newCol);
                updateFilter(filter.id, {
                  columnId: val,
                  operator: newOps[0].value,
                  value: '',
                });
              }}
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

            <Select
              value={filter.operator}
              onValueChange={(val) =>
                updateFilter(filter.id, { operator: val as FilterOperator })
              }
            >
              <SelectTrigger size="sm" className="w-[120px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {operators.map((op) => (
                  <SelectItem key={op.value} value={op.value}>
                    {op.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {needsValueInput(filter.operator) && (
              column?.type === 'checkbox' ? (
                <Select
                  value={filter.value}
                  onValueChange={(val) => updateFilter(filter.id, { value: val })}
                >
                  <SelectTrigger size="sm" className="w-[100px]">
                    <SelectValue placeholder="Value" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="true">Checked</SelectItem>
                    <SelectItem value="false">Unchecked</SelectItem>
                  </SelectContent>
                </Select>
              ) : column?.type === 'select' && column.options ? (
                <Select
                  value={filter.value}
                  onValueChange={(val) => updateFilter(filter.id, { value: val })}
                >
                  <SelectTrigger size="sm" className="w-[140px]">
                    <SelectValue placeholder="Value" />
                  </SelectTrigger>
                  <SelectContent>
                    {column.options.map((opt) => (
                      <SelectItem key={opt} value={opt}>
                        {opt}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : (
                <Input
                  className="h-8 w-[140px] text-sm"
                  placeholder="Value..."
                  type={column?.type === 'number' ? 'number' : column?.type === 'date' ? 'date' : 'text'}
                  value={filter.value}
                  onChange={(e) => updateFilter(filter.id, { value: e.target.value })}
                />
              )
            )}

            <Button
              variant="ghost"
              size="icon-xs"
              onClick={() => removeFilter(filter.id)}
            >
              <X className="size-3" />
            </Button>
          </div>
        );
      })}
      <Button variant="ghost" size="sm" onClick={addFilter} className="text-muted-foreground">
        <Plus className="size-3.5" />
        Add filter
      </Button>
    </div>
  );
}
