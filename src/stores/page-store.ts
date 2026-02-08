import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { Page } from '@/types/page';
import { KanbanCard, KanbanColumn } from '@/types/kanban';
import { TableColumn, TableRow, Filter, Sort } from '@/types/table';
import { CalendarEvent } from '@/types/calendar';
import { generateId } from '@/lib/id';
import { storageAdapter } from '@/lib/storage-adapter';

interface PageState {
  pages: Record<string, Page>;

  setPage: (page: Page) => void;
  removePage: (id: string) => void;
  updatePageTitle: (id: string, title: string) => void;
  updatePageIcon: (id: string, icon: string) => void;

  // Document operations
  updateDocumentContent: (pageId: string, content: Record<string, unknown>) => void;

  // Board operations
  addCard: (pageId: string, columnId: string, card: Omit<KanbanCard, 'id' | 'createdAt' | 'columnId'>) => string;
  updateCard: (pageId: string, cardId: string, updates: Partial<KanbanCard>) => void;
  removeCard: (pageId: string, cardId: string) => void;
  moveCard: (pageId: string, cardId: string, fromColumnId: string, toColumnId: string, newIndex: number) => void;
  addColumn: (pageId: string, column: Omit<KanbanColumn, 'id'>) => string;
  removeColumn: (pageId: string, columnId: string) => void;
  updateColumn: (pageId: string, columnId: string, updates: Partial<KanbanColumn>) => void;

  // Table operations
  addTableColumn: (pageId: string, column: Omit<TableColumn, 'id'>) => void;
  removeTableColumn: (pageId: string, columnId: string) => void;
  updateTableColumn: (pageId: string, columnId: string, updates: Partial<TableColumn>) => void;
  addTableRow: (pageId: string) => void;
  removeTableRow: (pageId: string, rowId: string) => void;
  updateCell: (pageId: string, rowId: string, columnId: string, value: string | number | boolean | null) => void;
  setFilters: (pageId: string, filters: Filter[]) => void;
  setSorts: (pageId: string, sorts: Sort[]) => void;

  // Calendar operations
  addEvent: (pageId: string, event: Omit<CalendarEvent, 'id'>) => void;
  updateEvent: (pageId: string, eventId: string, updates: Partial<CalendarEvent>) => void;
  removeEvent: (pageId: string, eventId: string) => void;
}

export const usePageStore = create<PageState>()(
  persist(
    (set, get) => ({
      pages: {},

      setPage: (page) => set((s) => ({ pages: { ...s.pages, [page.id]: page } })),
      removePage: (id) => set((s) => {
        const { [id]: _, ...rest } = s.pages;
        return { pages: rest };
      }),
      updatePageTitle: (id, title) => set((s) => {
        const page = s.pages[id];
        if (!page) return s;
        return { pages: { ...s.pages, [id]: { ...page, title, updatedAt: new Date().toISOString() } } };
      }),
      updatePageIcon: (id, icon) => set((s) => {
        const page = s.pages[id];
        if (!page) return s;
        return { pages: { ...s.pages, [id]: { ...page, icon, updatedAt: new Date().toISOString() } } };
      }),

      // Document
      updateDocumentContent: (pageId, content) => set((s) => {
        const page = s.pages[pageId];
        if (!page) return s;
        return { pages: { ...s.pages, [pageId]: { ...page, document: { content }, updatedAt: new Date().toISOString() } } };
      }),

      // Board
      addCard: (pageId, columnId, cardData) => {
        const id = generateId();
        const card: KanbanCard = { ...cardData, id, columnId, createdAt: new Date().toISOString() };
        set((s) => {
          const page = s.pages[pageId];
          if (!page?.board) return s;
          const board = { ...page.board };
          board.cards = { ...board.cards, [id]: card };
          board.cardOrder = { ...board.cardOrder, [columnId]: [...(board.cardOrder[columnId] || []), id] };
          return { pages: { ...s.pages, [pageId]: { ...page, board, updatedAt: new Date().toISOString() } } };
        });
        return id;
      },

      updateCard: (pageId, cardId, updates) => set((s) => {
        const page = s.pages[pageId];
        if (!page?.board) return s;
        const card = page.board.cards[cardId];
        if (!card) return s;
        const board = { ...page.board, cards: { ...page.board.cards, [cardId]: { ...card, ...updates } } };
        return { pages: { ...s.pages, [pageId]: { ...page, board, updatedAt: new Date().toISOString() } } };
      }),

      removeCard: (pageId, cardId) => set((s) => {
        const page = s.pages[pageId];
        if (!page?.board) return s;
        const card = page.board.cards[cardId];
        if (!card) return s;
        const { [cardId]: _, ...remainingCards } = page.board.cards;
        const cardOrder = { ...page.board.cardOrder };
        cardOrder[card.columnId] = (cardOrder[card.columnId] || []).filter(id => id !== cardId);
        return { pages: { ...s.pages, [pageId]: { ...page, board: { ...page.board, cards: remainingCards, cardOrder }, updatedAt: new Date().toISOString() } } };
      }),

      moveCard: (pageId, cardId, fromColumnId, toColumnId, newIndex) => set((s) => {
        const page = s.pages[pageId];
        if (!page?.board) return s;
        const cardOrder = { ...page.board.cardOrder };
        cardOrder[fromColumnId] = (cardOrder[fromColumnId] || []).filter(id => id !== cardId);
        const destList = [...(cardOrder[toColumnId] || [])];
        destList.splice(newIndex, 0, cardId);
        cardOrder[toColumnId] = destList;
        const cards = { ...page.board.cards, [cardId]: { ...page.board.cards[cardId], columnId: toColumnId } };
        return { pages: { ...s.pages, [pageId]: { ...page, board: { ...page.board, cards, cardOrder }, updatedAt: new Date().toISOString() } } };
      }),

      addColumn: (pageId, columnData) => {
        const id = generateId();
        set((s) => {
          const page = s.pages[pageId];
          if (!page?.board) return s;
          const column: KanbanColumn = { ...columnData, id };
          const board = {
            ...page.board,
            columns: [...page.board.columns, column],
            cardOrder: { ...page.board.cardOrder, [id]: [] },
          };
          return { pages: { ...s.pages, [pageId]: { ...page, board, updatedAt: new Date().toISOString() } } };
        });
        return id;
      },

      removeColumn: (pageId, columnId) => set((s) => {
        const page = s.pages[pageId];
        if (!page?.board) return s;
        const columns = page.board.columns.filter(c => c.id !== columnId);
        const cardIdsToRemove = page.board.cardOrder[columnId] || [];
        const cards = { ...page.board.cards };
        cardIdsToRemove.forEach(id => delete cards[id]);
        const { [columnId]: _, ...cardOrder } = page.board.cardOrder;
        return { pages: { ...s.pages, [pageId]: { ...page, board: { columns, cards, cardOrder }, updatedAt: new Date().toISOString() } } };
      }),

      updateColumn: (pageId, columnId, updates) => set((s) => {
        const page = s.pages[pageId];
        if (!page?.board) return s;
        const columns = page.board.columns.map(c => c.id === columnId ? { ...c, ...updates } : c);
        return { pages: { ...s.pages, [pageId]: { ...page, board: { ...page.board, columns }, updatedAt: new Date().toISOString() } } };
      }),

      // Table
      addTableColumn: (pageId, columnData) => set((s) => {
        const page = s.pages[pageId];
        if (!page?.table) return s;
        const column: TableColumn = { ...columnData, id: generateId() };
        return { pages: { ...s.pages, [pageId]: { ...page, table: { ...page.table, columns: [...page.table.columns, column] }, updatedAt: new Date().toISOString() } } };
      }),

      removeTableColumn: (pageId, columnId) => set((s) => {
        const page = s.pages[pageId];
        if (!page?.table) return s;
        const columns = page.table.columns.filter(c => c.id !== columnId);
        const rows = page.table.rows.map(r => {
          const { [columnId]: _, ...cells } = r.cells;
          return { ...r, cells };
        });
        return { pages: { ...s.pages, [pageId]: { ...page, table: { ...page.table, columns, rows }, updatedAt: new Date().toISOString() } } };
      }),

      updateTableColumn: (pageId, columnId, updates) => set((s) => {
        const page = s.pages[pageId];
        if (!page?.table) return s;
        const columns = page.table.columns.map(c => c.id === columnId ? { ...c, ...updates } : c);
        return { pages: { ...s.pages, [pageId]: { ...page, table: { ...page.table, columns }, updatedAt: new Date().toISOString() } } };
      }),

      addTableRow: (pageId) => set((s) => {
        const page = s.pages[pageId];
        if (!page?.table) return s;
        const row: TableRow = { id: generateId(), cells: {} };
        return { pages: { ...s.pages, [pageId]: { ...page, table: { ...page.table, rows: [...page.table.rows, row] }, updatedAt: new Date().toISOString() } } };
      }),

      removeTableRow: (pageId, rowId) => set((s) => {
        const page = s.pages[pageId];
        if (!page?.table) return s;
        return { pages: { ...s.pages, [pageId]: { ...page, table: { ...page.table, rows: page.table.rows.filter(r => r.id !== rowId) }, updatedAt: new Date().toISOString() } } };
      }),

      updateCell: (pageId, rowId, columnId, value) => set((s) => {
        const page = s.pages[pageId];
        if (!page?.table) return s;
        const rows = page.table.rows.map(r =>
          r.id === rowId ? { ...r, cells: { ...r.cells, [columnId]: value } } : r
        );
        return { pages: { ...s.pages, [pageId]: { ...page, table: { ...page.table, rows }, updatedAt: new Date().toISOString() } } };
      }),

      setFilters: (pageId, filters) => set((s) => {
        const page = s.pages[pageId];
        if (!page?.table) return s;
        return { pages: { ...s.pages, [pageId]: { ...page, table: { ...page.table, filters }, updatedAt: new Date().toISOString() } } };
      }),

      setSorts: (pageId, sorts) => set((s) => {
        const page = s.pages[pageId];
        if (!page?.table) return s;
        return { pages: { ...s.pages, [pageId]: { ...page, table: { ...page.table, sorts }, updatedAt: new Date().toISOString() } } };
      }),

      // Calendar
      addEvent: (pageId, eventData) => set((s) => {
        const page = s.pages[pageId];
        if (!page?.calendar) return s;
        const event: CalendarEvent = { ...eventData, id: generateId() };
        return { pages: { ...s.pages, [pageId]: { ...page, calendar: { events: [...page.calendar.events, event] }, updatedAt: new Date().toISOString() } } };
      }),

      updateEvent: (pageId, eventId, updates) => set((s) => {
        const page = s.pages[pageId];
        if (!page?.calendar) return s;
        const events = page.calendar.events.map(e => e.id === eventId ? { ...e, ...updates } : e);
        return { pages: { ...s.pages, [pageId]: { ...page, calendar: { events }, updatedAt: new Date().toISOString() } } };
      }),

      removeEvent: (pageId, eventId) => set((s) => {
        const page = s.pages[pageId];
        if (!page?.calendar) return s;
        return { pages: { ...s.pages, [pageId]: { ...page, calendar: { events: page.calendar.events.filter(e => e.id !== eventId) }, updatedAt: new Date().toISOString() } } };
      }),
    }),
    { name: 'pm-page-store', storage: createJSONStorage(() => storageAdapter) }
  )
);
