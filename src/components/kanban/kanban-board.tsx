'use client';

import { DragDropProvider } from '@dnd-kit/react';
import { Page } from '@/types/page';
import { usePageStore } from '@/stores/page-store';
import { KanbanColumn } from './kanban-column';
import { AddColumnForm } from './add-column-form';

interface KanbanBoardProps {
  page: Page;
}

export function KanbanBoard({ page }: KanbanBoardProps) {
  const board = page.board;
  const moveCard = usePageStore((s) => s.moveCard);

  if (!board) return null;

  const handleDragEnd = (event: { operation: { source: any; target: any }; canceled: boolean }) => {
    const { source, target } = event.operation;
    if (event.canceled || !source || !target) return;

    const sourceData = source.data;
    const targetData = target.data;

    if (!sourceData?.cardId) return;

    const cardId = sourceData.cardId as string;
    const fromColumnId = sourceData.columnId as string;

    // Determine target column and index
    let toColumnId: string;
    let newIndex: number;

    if (targetData?.cardId) {
      // Dropped on another card - get that card's column and index
      toColumnId = targetData.columnId as string;
      const targetCardIds = board.cardOrder[toColumnId] || [];
      const targetIdx = targetCardIds.indexOf(targetData.cardId as string);
      newIndex = targetIdx >= 0 ? targetIdx : targetCardIds.length;
    } else if (targetData?.columnId) {
      // Dropped on a column directly (empty area)
      toColumnId = targetData.columnId as string;
      newIndex = (board.cardOrder[toColumnId] || []).length;
    } else {
      return;
    }

    // Don't do anything if card hasn't moved
    if (fromColumnId === toColumnId) {
      const currentOrder = board.cardOrder[fromColumnId] || [];
      const currentIdx = currentOrder.indexOf(cardId);
      if (currentIdx === newIndex) return;
    }

    moveCard(page.id, cardId, fromColumnId, toColumnId, newIndex);
  };

  return (
    <DragDropProvider onDragEnd={handleDragEnd}>
      <div className="flex gap-4 overflow-x-auto pb-4 h-full items-start">
        {board.columns.map((column) => {
          const cardIds = board.cardOrder[column.id] || [];
          const cards = cardIds
            .map((id) => board.cards[id])
            .filter(Boolean);
          return (
            <KanbanColumn
              key={column.id}
              column={column}
              cards={cards}
              pageId={page.id}
            />
          );
        })}
        <AddColumnForm pageId={page.id} />
      </div>
    </DragDropProvider>
  );
}
