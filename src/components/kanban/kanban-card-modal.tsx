'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { usePageStore } from '@/stores/page-store';
import { LABEL_COLORS, PRIORITY_COLORS } from '@/lib/constants';
import { generateId } from '@/lib/id';
import { KanbanCard, Priority, Label, ChecklistItem } from '@/types/kanban';
import {
  Calendar,
  Tag,
  CheckSquare,
  Flag,
  Trash2,
  Plus,
  X,
} from 'lucide-react';

interface KanbanCardModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  card: KanbanCard;
  pageId: string;
}

export function KanbanCardModal({
  open,
  onOpenChange,
  card,
  pageId,
}: KanbanCardModalProps) {
  const updateCard = usePageStore((s) => s.updateCard);
  const removeCard = usePageStore((s) => s.removeCard);

  const [title, setTitle] = useState(card.title);
  const [description, setDescription] = useState(card.description);

  // Label form
  const [showLabelForm, setShowLabelForm] = useState(false);
  const [newLabelText, setNewLabelText] = useState('');
  const [newLabelColor, setNewLabelColor] = useState(LABEL_COLORS[0]);

  // Checklist form
  const [newChecklistItem, setNewChecklistItem] = useState('');

  const save = (updates: Partial<KanbanCard>) => {
    updateCard(pageId, card.id, updates);
  };

  const handleTitleBlur = () => {
    const trimmed = title.trim();
    if (trimmed && trimmed !== card.title) {
      save({ title: trimmed });
    }
  };

  const handleDescriptionBlur = () => {
    if (description !== card.description) {
      save({ description });
    }
  };

  const addLabel = () => {
    const trimmed = newLabelText.trim();
    if (!trimmed) return;
    const label: Label = { id: generateId(), text: trimmed, color: newLabelColor };
    save({ labels: [...card.labels, label] });
    setNewLabelText('');
    setShowLabelForm(false);
  };

  const removeLabel = (labelId: string) => {
    save({ labels: card.labels.filter((l) => l.id !== labelId) });
  };

  const addChecklistItem = () => {
    const trimmed = newChecklistItem.trim();
    if (!trimmed) return;
    const item: ChecklistItem = { id: generateId(), text: trimmed, completed: false };
    save({ checklist: [...card.checklist, item] });
    setNewChecklistItem('');
  };

  const toggleChecklistItem = (itemId: string) => {
    save({
      checklist: card.checklist.map((i) =>
        i.id === itemId ? { ...i, completed: !i.completed } : i
      ),
    });
  };

  const removeChecklistItem = (itemId: string) => {
    save({ checklist: card.checklist.filter((i) => i.id !== itemId) });
  };

  const handleDelete = () => {
    removeCard(pageId, card.id);
    onOpenChange(false);
  };

  const completedCount = card.checklist.filter((i) => i.completed).length;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="sr-only">Edit card</DialogTitle>
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={handleTitleBlur}
            onKeyDown={(e) => {
              if (e.key === 'Enter') e.currentTarget.blur();
            }}
            className="text-lg font-semibold border-none shadow-none px-0 focus-visible:ring-0"
            placeholder="Card title"
          />
        </DialogHeader>

        <div className="space-y-5 mt-2">
          {/* Description */}
          <div>
            <label className="text-sm font-medium text-muted-foreground mb-1.5 block">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              onBlur={handleDescriptionBlur}
              placeholder="Add a description..."
              className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring resize-y"
            />
          </div>

          <Separator />

          {/* Labels */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Tag className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">Labels</span>
            </div>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {card.labels.map((label) => (
                <Badge
                  key={label.id}
                  style={{ backgroundColor: label.color, color: '#fff' }}
                  className="gap-1 cursor-default"
                >
                  {label.text}
                  <button
                    onClick={() => removeLabel(label.id)}
                    className="ml-0.5 hover:opacity-75"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
            {showLabelForm ? (
              <div className="space-y-2">
                <Input
                  autoFocus
                  placeholder="Label text..."
                  value={newLabelText}
                  onChange={(e) => setNewLabelText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') addLabel();
                    if (e.key === 'Escape') setShowLabelForm(false);
                  }}
                />
                <div className="flex items-center gap-1.5">
                  {LABEL_COLORS.map((c) => (
                    <button
                      key={c}
                      onClick={() => setNewLabelColor(c)}
                      className="h-5 w-5 rounded-full transition-transform"
                      style={{
                        backgroundColor: c,
                        transform: newLabelColor === c ? 'scale(1.25)' : 'scale(1)',
                        outline: newLabelColor === c ? '2px solid currentColor' : 'none',
                        outlineOffset: '2px',
                      }}
                    />
                  ))}
                </div>
                <div className="flex gap-1">
                  <Button size="sm" onClick={addLabel}>
                    Add
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setShowLabelForm(false)}>
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <Button
                size="sm"
                variant="outline"
                onClick={() => setShowLabelForm(true)}
              >
                <Plus className="h-3 w-3 mr-1" />
                Add label
              </Button>
            )}
          </div>

          <Separator />

          {/* Due Date */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">Due date</span>
            </div>
            <Input
              type="date"
              value={card.dueDate || ''}
              onChange={(e) => save({ dueDate: e.target.value || null })}
              className="w-auto"
            />
          </div>

          <Separator />

          {/* Priority */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Flag className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">Priority</span>
            </div>
            <Select
              value={card.priority}
              onValueChange={(v) => save({ priority: v as Priority })}
            >
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(['low', 'medium', 'high', 'urgent'] as Priority[]).map((p) => (
                  <SelectItem key={p} value={p}>
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: PRIORITY_COLORS[p] }}
                      />
                      <span className="capitalize">{p}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Separator />

          {/* Checklist */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <CheckSquare className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">
                Checklist
                {card.checklist.length > 0 && (
                  <span className="text-muted-foreground font-normal ml-1">
                    ({completedCount}/{card.checklist.length})
                  </span>
                )}
              </span>
            </div>
            {card.checklist.length > 0 && (
              <div className="mb-2 h-1.5 w-full rounded-full bg-secondary overflow-hidden">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{
                    width: `${(completedCount / card.checklist.length) * 100}%`,
                  }}
                />
              </div>
            )}
            <div className="space-y-1 mb-2">
              {card.checklist.map((item) => (
                <div key={item.id} className="flex items-center gap-2 group">
                  <Checkbox
                    checked={item.completed}
                    onCheckedChange={() => toggleChecklistItem(item.id)}
                  />
                  <span
                    className={`flex-1 text-sm ${item.completed ? 'line-through text-muted-foreground' : ''}`}
                  >
                    {item.text}
                  </span>
                  <button
                    onClick={() => removeChecklistItem(item.id)}
                    className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-opacity"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex gap-1">
              <Input
                placeholder="Add an item..."
                value={newChecklistItem}
                onChange={(e) => setNewChecklistItem(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') addChecklistItem();
                }}
              />
              <Button size="sm" onClick={addChecklistItem} variant="outline">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <Separator />

          {/* Delete */}
          <Button variant="destructive" size="sm" onClick={handleDelete} className="w-full">
            <Trash2 className="h-4 w-4 mr-1" />
            Delete card
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
