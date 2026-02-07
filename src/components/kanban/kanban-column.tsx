'use client';

import { useState } from 'react';
import { useDroppable } from '@dnd-kit/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { KanbanColumn as KanbanColumnType, KanbanCard as KanbanCardType } from '@/types/kanban';
import { usePageStore } from '@/stores/page-store';
import { KanbanCard } from './kanban-card';
import { AddCardForm } from './add-card-form';
import { Trash2 } from 'lucide-react';

interface KanbanColumnProps {
  column: KanbanColumnType;
  cards: KanbanCardType[];
  pageId: string;
}

export function KanbanColumn({ column, cards, pageId }: KanbanColumnProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(column.title);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const updateColumn = usePageStore((s) => s.updateColumn);
  const removeColumn = usePageStore((s) => s.removeColumn);

  const { ref, isDropTarget } = useDroppable({
    id: column.id,
    data: { columnId: column.id },
  });

  const handleTitleSubmit = () => {
    const trimmed = title.trim();
    if (trimmed && trimmed !== column.title) {
      updateColumn(pageId, column.id, { title: trimmed });
    } else {
      setTitle(column.title);
    }
    setIsEditing(false);
  };

  const handleDelete = () => {
    removeColumn(pageId, column.id);
    setShowDeleteConfirm(false);
  };

  return (
    <div className="flex-shrink-0 w-72 flex flex-col max-h-full">
      {/* Column header */}
      <div className="flex items-center gap-2 px-2 py-2 mb-1">
        <span
          className="h-3 w-3 rounded-full flex-shrink-0"
          style={{ backgroundColor: column.color }}
        />
        {isEditing ? (
          <Input
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={handleTitleSubmit}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleTitleSubmit();
              if (e.key === 'Escape') {
                setTitle(column.title);
                setIsEditing(false);
              }
            }}
            className="h-6 text-sm font-semibold px-1"
          />
        ) : (
          <button
            onClick={() => setIsEditing(true)}
            className="text-sm font-semibold truncate text-left flex-1"
          >
            {column.title}
          </button>
        )}
        <span className="text-xs text-muted-foreground tabular-nums">
          {cards.length}
        </span>
        {showDeleteConfirm ? (
          <div className="flex items-center gap-1">
            <Button
              size="sm"
              variant="destructive"
              className="h-6 text-xs px-2"
              onClick={handleDelete}
            >
              Delete
            </Button>
            <Button
              size="sm"
              variant="ghost"
              className="h-6 text-xs px-2"
              onClick={() => setShowDeleteConfirm(false)}
            >
              Cancel
            </Button>
          </div>
        ) : (
          <Button
            size="sm"
            variant="ghost"
            className="h-6 w-6 p-0 text-muted-foreground hover:text-destructive"
            onClick={() => setShowDeleteConfirm(true)}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        )}
      </div>

      {/* Cards area */}
      <div
        ref={ref}
        className={`flex-1 overflow-y-auto space-y-2 px-1 py-1 rounded-lg transition-colors min-h-[40px] ${
          isDropTarget ? 'bg-accent/50' : ''
        }`}
      >
        {cards.map((card, index) => (
          <KanbanCard
            key={card.id}
            card={card}
            pageId={pageId}
            columnId={column.id}
            index={index}
          />
        ))}
      </div>

      {/* Add card form */}
      <div className="px-1 pt-2">
        <AddCardForm pageId={pageId} columnId={column.id} />
      </div>
    </div>
  );
}
