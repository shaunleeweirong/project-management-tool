'use client';

import { useState } from 'react';
import { useSortable } from '@dnd-kit/react/sortable';
import { Badge } from '@/components/ui/badge';
import { KanbanCard as KanbanCardType } from '@/types/kanban';
import { PRIORITY_COLORS } from '@/lib/constants';
import { KanbanCardModal } from './kanban-card-modal';
import { Calendar, CheckSquare } from 'lucide-react';

interface KanbanCardProps {
  card: KanbanCardType;
  pageId: string;
  columnId: string;
  index: number;
}

export function KanbanCard({ card, pageId, columnId, index }: KanbanCardProps) {
  const [modalOpen, setModalOpen] = useState(false);

  const { ref, isDragging } = useSortable({
    id: card.id,
    index,
    group: columnId,
    data: { cardId: card.id, columnId },
  });

  const completedCount = card.checklist.filter((i) => i.completed).length;
  const totalChecklist = card.checklist.length;
  const hasDueDate = !!card.dueDate;
  const isOverdue =
    hasDueDate && new Date(card.dueDate!) < new Date(new Date().toDateString());

  return (
    <>
      <div
        ref={ref}
        onClick={() => {
          if (!isDragging) setModalOpen(true);
        }}
        className={`rounded-lg border bg-card p-3 shadow-sm cursor-pointer transition-all hover:shadow-md ${
          isDragging ? 'opacity-50 shadow-lg rotate-2' : ''
        }`}
      >
        {/* Labels */}
        {card.labels.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-2">
            {card.labels.map((label) => (
              <span
                key={label.id}
                className="inline-block h-1.5 w-8 rounded-full"
                style={{ backgroundColor: label.color }}
                title={label.text}
              />
            ))}
          </div>
        )}

        {/* Title */}
        <p className="text-sm font-medium leading-snug">{card.title}</p>

        {/* Meta row */}
        {(hasDueDate || totalChecklist > 0 || card.priority !== 'low') && (
          <div className="flex items-center gap-2 mt-2 flex-wrap">
            {/* Priority */}
            {card.priority !== 'low' && (
              <span
                className="inline-flex items-center gap-1 text-xs capitalize"
                style={{ color: PRIORITY_COLORS[card.priority] }}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: PRIORITY_COLORS[card.priority] }}
                />
                {card.priority}
              </span>
            )}

            {/* Due date */}
            {hasDueDate && (
              <span
                className={`inline-flex items-center gap-1 text-xs ${
                  isOverdue ? 'text-destructive' : 'text-muted-foreground'
                }`}
              >
                <Calendar className="h-3 w-3" />
                {new Date(card.dueDate!).toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                })}
              </span>
            )}

            {/* Checklist progress */}
            {totalChecklist > 0 && (
              <span
                className={`inline-flex items-center gap-1 text-xs ${
                  completedCount === totalChecklist
                    ? 'text-green-600'
                    : 'text-muted-foreground'
                }`}
              >
                <CheckSquare className="h-3 w-3" />
                {completedCount}/{totalChecklist}
              </span>
            )}
          </div>
        )}
      </div>

      {modalOpen && (
        <KanbanCardModal
          open={modalOpen}
          onOpenChange={setModalOpen}
          card={card}
          pageId={pageId}
        />
      )}
    </>
  );
}
