'use client';

import { useState } from 'react';
import { Filter, Sort, TableColumn, ColumnType } from '@/types/table';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { FilterBar } from '@/components/table/filter-bar';
import { SortControls } from '@/components/table/sort-controls';
import { AddColumnForm } from '@/components/table/add-column-form';
import { ListFilter, ArrowUpDown } from 'lucide-react';

interface TableHeaderProps {
  columns: TableColumn[];
  filters: Filter[];
  sorts: Sort[];
  rowCount: number;
  onFiltersChange: (filters: Filter[]) => void;
  onSortsChange: (sorts: Sort[]) => void;
  onAddColumn: (column: { name: string; type: ColumnType; options?: string[] }) => void;
}

export function TableHeader({
  columns,
  filters,
  sorts,
  rowCount,
  onFiltersChange,
  onSortsChange,
  onAddColumn,
}: TableHeaderProps) {
  const [filterOpen, setFilterOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);

  return (
    <div className="flex items-center gap-1 py-2">
      <Popover open={filterOpen} onOpenChange={setFilterOpen}>
        <PopoverTrigger asChild>
          <Button variant="ghost" size="sm" className="text-muted-foreground gap-1.5">
            <ListFilter className="size-3.5" />
            Filter
            {filters.length > 0 && (
              <span className="ml-0.5 bg-primary text-primary-foreground rounded-full size-4 text-[10px] inline-flex items-center justify-center">
                {filters.length}
              </span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto max-w-[520px]" align="start">
          <FilterBar filters={filters} columns={columns} onChange={onFiltersChange} />
        </PopoverContent>
      </Popover>

      <Popover open={sortOpen} onOpenChange={setSortOpen}>
        <PopoverTrigger asChild>
          <Button variant="ghost" size="sm" className="text-muted-foreground gap-1.5">
            <ArrowUpDown className="size-3.5" />
            Sort
            {sorts.length > 0 && (
              <span className="ml-0.5 bg-primary text-primary-foreground rounded-full size-4 text-[10px] inline-flex items-center justify-center">
                {sorts.length}
              </span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto max-w-[400px]" align="start">
          <SortControls sorts={sorts} columns={columns} onChange={onSortsChange} />
        </PopoverContent>
      </Popover>

      <AddColumnForm onAdd={onAddColumn} />

      <span className="ml-auto text-xs text-muted-foreground">
        {rowCount} {rowCount === 1 ? 'row' : 'rows'}
      </span>
    </div>
  );
}
