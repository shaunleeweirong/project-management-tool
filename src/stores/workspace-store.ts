import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { PageType } from '@/types/workspace';
import { Page } from '@/types/page';
import { generateId } from '@/lib/id';
import { PAGE_ICONS } from '@/lib/constants';
import { usePageStore } from './page-store';
import { storageAdapter } from '@/lib/storage-adapter';

interface WorkspaceState {
  pageOrder: string[]; // top-level page IDs in order
  currentPageId: string | null;
  initialized: boolean;

  setCurrentPage: (id: string | null) => void;
  createPage: (type: PageType, parentId?: string | null, title?: string) => string;
  deletePage: (id: string) => void;
  reorderPages: (pageIds: string[]) => void;
  movePage: (pageId: string, newParentId: string | null, index?: number) => void;
  setInitialized: (v: boolean) => void;
}

export const useWorkspaceStore = create<WorkspaceState>()(
  persist(
    (set, get) => ({
      pageOrder: [],
      currentPageId: null,
      initialized: false,

      setCurrentPage: (id) => set({ currentPageId: id }),

      createPage: (type, parentId = null, title) => {
        const id = generateId();
        const page: Page = {
          id,
          title: title || `Untitled ${type}`,
          icon: PAGE_ICONS[type],
          type,
          parentId,
          children: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        // Initialize type-specific data
        if (type === 'document') {
          page.document = { content: {} };
        } else if (type === 'board') {
          const defaultColumns = [
            { id: generateId(), title: 'To Do', color: '#6b7280' },
            { id: generateId(), title: 'In Progress', color: '#3b82f6' },
            { id: generateId(), title: 'Done', color: '#22c55e' },
          ];
          page.board = {
            columns: defaultColumns,
            cards: {},
            cardOrder: Object.fromEntries(defaultColumns.map(c => [c.id, []])),
          };
        } else if (type === 'table') {
          page.table = {
            columns: [
              { id: generateId(), name: 'Name', type: 'text' as const },
              { id: generateId(), name: 'Status', type: 'select' as const, options: ['Todo', 'In Progress', 'Done'] },
            ],
            rows: [],
            filters: [],
            sorts: [],
          };
        } else if (type === 'calendar') {
          page.calendar = { events: [] };
        }

        // Add to page store
        usePageStore.getState().setPage(page);

        // Update workspace
        if (parentId) {
          const parentPage = usePageStore.getState().pages[parentId];
          if (parentPage) {
            usePageStore.getState().setPage({
              ...parentPage,
              children: [...parentPage.children, id],
            });
          }
        } else {
          set((s) => ({ pageOrder: [...s.pageOrder, id] }));
        }

        return id;
      },

      deletePage: (id) => {
        const page = usePageStore.getState().pages[id];
        if (!page) return;

        // Remove children recursively
        page.children.forEach(childId => get().deletePage(childId));

        // Remove from parent
        if (page.parentId) {
          const parent = usePageStore.getState().pages[page.parentId];
          if (parent) {
            usePageStore.getState().setPage({
              ...parent,
              children: parent.children.filter(c => c !== id),
            });
          }
        }

        // Remove from page store
        usePageStore.getState().removePage(id);

        // Remove from order
        set((s) => ({
          pageOrder: s.pageOrder.filter(p => p !== id),
          currentPageId: s.currentPageId === id ? null : s.currentPageId,
        }));
      },

      movePage: (pageId, newParentId, index) => {
        const pageStore = usePageStore.getState();
        const page = pageStore.pages[pageId];
        if (!page) return;

        // Prevent nesting a page under itself or its own descendants
        if (newParentId) {
          let check: string | null = newParentId;
          while (check) {
            if (check === pageId) return;
            check = pageStore.pages[check]?.parentId ?? null;
          }
        }

        const oldParentId = page.parentId;

        // No-op if already in the right place and no reorder requested
        if (oldParentId === newParentId && index === undefined) return;

        // Same-parent reorder (just change position within siblings)
        if (oldParentId === newParentId && index !== undefined) {
          if (oldParentId) {
            const parent = pageStore.pages[oldParentId];
            if (parent) {
              const children = parent.children.filter(c => c !== pageId);
              const adjustedIndex = Math.min(index, children.length);
              children.splice(adjustedIndex, 0, pageId);
              pageStore.setPage({ ...parent, children });
            }
          } else {
            set((s) => {
              const order = s.pageOrder.filter(p => p !== pageId);
              const adjustedIndex = Math.min(index, order.length);
              order.splice(adjustedIndex, 0, pageId);
              return { pageOrder: order };
            });
          }
          return;
        }

        // 1. Remove from old parent's children or from top-level pageOrder
        if (oldParentId) {
          const oldParent = pageStore.pages[oldParentId];
          if (oldParent) {
            pageStore.setPage({
              ...oldParent,
              children: oldParent.children.filter(c => c !== pageId),
            });
          }
        } else {
          set((s) => ({ pageOrder: s.pageOrder.filter(p => p !== pageId) }));
        }

        // 2. Add to new parent's children or to top-level pageOrder
        if (newParentId) {
          const newParent = pageStore.pages[newParentId];
          if (newParent) {
            const children = [...newParent.children];
            if (index !== undefined) {
              children.splice(index, 0, pageId);
            } else {
              children.push(pageId);
            }
            pageStore.setPage({ ...newParent, children });
          }
        } else {
          set((s) => {
            const order = [...s.pageOrder];
            if (index !== undefined) {
              order.splice(index, 0, pageId);
            } else {
              order.push(pageId);
            }
            return { pageOrder: order };
          });
        }

        // 3. Update the page's parentId
        pageStore.setPage({ ...pageStore.pages[pageId], parentId: newParentId });
      },

      reorderPages: (pageIds) => set({ pageOrder: pageIds }),
      setInitialized: (v) => set({ initialized: v }),
    }),
    { name: 'pm-workspace-store', storage: createJSONStorage(() => storageAdapter) }
  )
);
