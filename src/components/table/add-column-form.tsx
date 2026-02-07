'use client';

import { useState } from 'react';
import { ColumnType } from '@/types/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Plus } from 'lucide-react';

interface AddColumnFormProps {
  onAdd: (column: { name: string; type: ColumnType; options?: string[] }) => void;
}

export function AddColumnForm({ onAdd }: AddColumnFormProps) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [type, setType] = useState<ColumnType>('text');
  const [optionsStr, setOptionsStr] = useState('');

  const reset = () => {
    setName('');
    setType('text');
    setOptionsStr('');
  };

  const handleSubmit = () => {
    if (!name.trim()) return;
    const column: { name: string; type: ColumnType; options?: string[] } = {
      name: name.trim(),
      type,
    };
    if (type === 'select' && optionsStr.trim()) {
      column.options = optionsStr.split(',').map((s) => s.trim()).filter(Boolean);
    }
    onAdd(column);
    reset();
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="sm" className="text-muted-foreground">
          <Plus className="size-3.5" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-64" align="start">
        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label className="text-xs">Column name</Label>
            <Input
              className="h-8 text-sm"
              placeholder="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSubmit();
              }}
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Type</Label>
            <Select value={type} onValueChange={(val) => setType(val as ColumnType)}>
              <SelectTrigger size="sm" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="text">Text</SelectItem>
                <SelectItem value="number">Number</SelectItem>
                <SelectItem value="select">Select</SelectItem>
                <SelectItem value="date">Date</SelectItem>
                <SelectItem value="checkbox">Checkbox</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {type === 'select' && (
            <div className="space-y-1.5">
              <Label className="text-xs">Options (comma-separated)</Label>
              <Input
                className="h-8 text-sm"
                placeholder="Option 1, Option 2, ..."
                value={optionsStr}
                onChange={(e) => setOptionsStr(e.target.value)}
              />
            </div>
          )}
          <Button size="sm" className="w-full" onClick={handleSubmit}>
            Add column
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
