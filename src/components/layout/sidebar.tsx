'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useUIStore } from '@/stores/ui-store';
import { useWorkspaceStore } from '@/stores/workspace-store';
import { usePageStore } from '@/stores/page-store';
import { PageType } from '@/types/workspace';
import { isElectron } from '@/lib/env';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import {
  Search,
  Plus,
  FileText,
  LayoutGrid,
  Table,
  Calendar,
  Trash2,
  ChevronRight,
  PanelLeftClose,
  PanelLeft,
  GripVertical,
  CornerDownRight,
} from 'lucide-react';

function NewPageMenuItems({ onSelect }: { onSelect: (type: PageType) => void }) {
  return (
    <>
      <DropdownMenuItem onClick={() => onSelect('document')}>
        <FileText className="size-4" /> Document
      </DropdownMenuItem>
      <DropdownMenuItem onClick={() => onSelect('board')}>
        <LayoutGrid className="size-4" /> Board
      </DropdownMenuItem>
      <DropdownMenuItem onClick={() => onSelect('table')}>
        <Table className="size-4" /> Table
      </DropdownMenuItem>
      <DropdownMenuItem onClick={() => onSelect('calendar')}>
        <Calendar className="size-4" /> Calendar
      </DropdownMenuItem>
    </>
  );
}

// ── Drag state shared across all PageItems ────────────────────────
let draggedPageId: string | null = null;

export function Sidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const sidebarOpen = useUIStore((s) => s.sidebarOpen);
  const toggleSidebar = useUIStore((s) => s.toggleSidebar);
  const sidebarWidth = useUIStore((s) => s.sidebarWidth);
  const setSearchOpen = useUIStore((s) => s.setSearchOpen);
  const pageOrder = useWorkspaceStore((s) => s.pageOrder);
  const createPage = useWorkspaceStore((s) => s.createPage);
  const deletePage = useWorkspaceStore((s) => s.deletePage);
  const pages = usePageStore((s) => s.pages);

  useEffect(() => { setMounted(true); }, []);

  if (!mounted) {
    return <div className="w-[260px] h-screen bg-sidebar-bg border-r border-border-color" />;
  }

  const handleCreatePage = (type: PageType) => {
    const id = createPage(type);
    router.push(`/workspace/${id}`);
  };

  const handleDeletePage = (id: string) => {
    deletePage(id);
    if (pathname === `/workspace/${id}`) {
      router.push('/workspace');
    }
  };

  const currentPageId = pathname.split('/workspace/')[1] || null;

  return (
    <>
      {!sidebarOpen && (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={toggleSidebar}
              className="fixed top-3 left-3 z-40 text-muted-foreground"
              aria-label="Open sidebar"
            >
              <PanelLeft className="size-[18px]" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="right">Open sidebar</TooltipContent>
        </Tooltip>
      )}
      <aside
        className={cn(
          'h-screen flex flex-col bg-sidebar-bg border-r border-border-color transition-all duration-200 overflow-hidden flex-shrink-0',
          sidebarOpen ? 'opacity-100' : 'w-0 opacity-0'
        )}
        style={{ width: sidebarOpen ? sidebarWidth : 0 }}
      >
        {/* Traffic light spacer for macOS Electron */}
        {isElectron() && <div className="h-[38px] flex-shrink-0 app-drag-region" />}

        {/* Header */}
        <div className="flex items-center justify-between px-3 py-2">
          <span className="font-semibold text-sm text-sidebar-text truncate">Project Manager</span>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon-xs"
                onClick={toggleSidebar}
                className="text-sidebar-text-muted"
                aria-label="Close sidebar"
              >
                <PanelLeftClose className="size-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right">Close sidebar</TooltipContent>
          </Tooltip>
        </div>

        {/* Search */}
        <div className="px-2 pb-2 flex flex-col gap-0.5">
          <Button
            variant="ghost"
            onClick={() => setSearchOpen(true)}
            className="justify-start gap-2 w-full px-2 py-1.5 h-auto text-sm text-sidebar-text-muted font-normal"
          >
            <Search className="size-[15px]" />
            <span>Search</span>
            <kbd className="ml-auto text-xs opacity-60 pointer-events-none">Cmd+K</kbd>
          </Button>
        </div>

        {/* Pages list */}
        <ScrollArea className="flex-1">
          <div className="px-2">
            <div className="flex items-center justify-between px-2 py-1">
              <span className="text-xs font-medium text-sidebar-text-muted uppercase tracking-wide">Pages</span>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon-xs" className="text-sidebar-text-muted">
                    <Plus className="size-3.5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  <NewPageMenuItems onSelect={handleCreatePage} />
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            <div className="flex flex-col gap-0.5 mt-1">
              {pageOrder.map((pageId) => {
                const page = pages[pageId];
                if (!page) return null;
                return (
                  <PageItem
                    key={pageId}
                    pageId={pageId}
                    depth={0}
                    isActive={currentPageId === pageId}
                    currentPageId={currentPageId}
                    onNavigate={() => router.push(`/workspace/${pageId}`)}
                    onDelete={() => handleDeletePage(pageId)}
                  />
                );
              })}
            </div>

            {pageOrder.length === 0 && (
              <div className="px-2 py-8 text-center text-sm text-sidebar-text-muted">
                No pages yet. Create one above.
              </div>
            )}
          </div>
        </ScrollArea>

        {/* Footer */}
        <Separator />
        <div className="p-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="justify-start gap-2 w-full h-auto px-2 py-1.5 text-sm text-sidebar-text font-normal"
              >
                <Plus className="size-[15px]" />
                <span>New Page</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <NewPageMenuItems onSelect={handleCreatePage} />
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </aside>
    </>
  );
}

// ── Drop indicator types ──────────────────────────────────────────
type DropPosition = 'above' | 'on' | 'below' | null;

function PageItem({
  pageId,
  depth,
  isActive,
  currentPageId,
  onNavigate,
  onDelete,
}: {
  pageId: string;
  depth: number;
  isActive: boolean;
  currentPageId: string | null;
  onNavigate: () => void;
  onDelete: () => void;
}) {
  const page = usePageStore((s) => s.pages[pageId]);
  const pages = usePageStore((s) => s.pages);
  const [expanded, setExpanded] = useState(false);
  const [dropPosition, setDropPosition] = useState<DropPosition>(null);
  const router = useRouter();
  const deletePage = useWorkspaceStore((s) => s.deletePage);
  const movePage = useWorkspaceStore((s) => s.movePage);
  const rowRef = useRef<HTMLDivElement>(null);

  // Auto-expand when a child is added
  const hasChildren = page ? page.children.length > 0 : false;
  useEffect(() => {
    if (hasChildren) setExpanded(true);
  }, [hasChildren]);

  const handleDragStart = useCallback((e: React.DragEvent) => {
    draggedPageId = pageId;
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', pageId);
    // Make the drag image slightly transparent
    if (rowRef.current) {
      const el = rowRef.current;
      el.style.opacity = '0.5';
      setTimeout(() => { el.style.opacity = '1'; }, 0);
    }
  }, [pageId]);

  const handleDragEnd = useCallback(() => {
    draggedPageId = null;
    setDropPosition(null);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!draggedPageId || draggedPageId === pageId) {
      setDropPosition(null);
      return;
    }

    const rect = rowRef.current?.getBoundingClientRect();
    if (!rect) return;

    const y = e.clientY - rect.top;
    const height = rect.height;

    // Top 25% = above, middle 50% = on (nest), bottom 25% = below
    if (y < height * 0.25) {
      setDropPosition('above');
    } else if (y > height * 0.75) {
      setDropPosition('below');
    } else {
      setDropPosition('on');
    }

    e.dataTransfer.dropEffect = 'move';
  }, [pageId]);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    // Only reset if actually leaving this element (not entering a child)
    if (rowRef.current && !rowRef.current.contains(e.relatedTarget as Node)) {
      setDropPosition(null);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const droppedId = draggedPageId;
    setDropPosition(null);
    draggedPageId = null;

    if (!droppedId || droppedId === pageId || !page) return;

    if (dropPosition === 'on') {
      // Nest: make droppedId a child of this page
      movePage(droppedId, pageId);
    } else if (dropPosition === 'above' || dropPosition === 'below') {
      // Reorder: place droppedId as sibling before/after this page
      const parentId = page.parentId;
      const siblings = parentId
        ? (pages[parentId]?.children ?? [])
        : useWorkspaceStore.getState().pageOrder;
      const draggedIndex = siblings.indexOf(droppedId);
      const currentIndex = siblings.indexOf(pageId);
      // After removing dragged item, indices above it shift down by 1
      const adjustedCurrent = draggedIndex !== -1 && draggedIndex < currentIndex
        ? currentIndex - 1
        : currentIndex;
      const targetIndex = dropPosition === 'above' ? adjustedCurrent : adjustedCurrent + 1;
      movePage(droppedId, parentId, targetIndex);
    }
  }, [pageId, page, pages, dropPosition, movePage]);

  if (!page) return null;

  return (
    <div>
      {/* Drop indicator line above */}
      {dropPosition === 'above' && (
        <div className="h-0.5 bg-accent rounded-full mx-2" />
      )}

      <div
        ref={rowRef}
        draggable
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          'group flex items-center gap-1 px-2 py-1 rounded-md text-sm cursor-pointer transition-colors',
          isActive
            ? 'bg-sidebar-hover text-sidebar-text font-medium'
            : 'text-sidebar-text hover:bg-sidebar-hover',
          dropPosition === 'on' && 'ring-2 ring-accent ring-inset bg-accent/10 rounded-md',
        )}
        style={{ paddingLeft: `${8 + depth * 12}px` }}
        onClick={onNavigate}
      >
        {/* Drag handle */}
        <span className="hidden group-hover:flex items-center text-sidebar-text-muted cursor-grab active:cursor-grabbing shrink-0">
          <GripVertical className="size-3" />
        </span>

        {/* Expand chevron / spacer */}
        {hasChildren ? (
          <button
            onClick={(e) => { e.stopPropagation(); setExpanded(!expanded); }}
            className="p-0.5 rounded hover:bg-sidebar-hover shrink-0"
          >
            <ChevronRight className={cn('size-3 transition-transform', expanded && 'rotate-90')} />
          </button>
        ) : (
          <span className="w-4 shrink-0 group-hover:hidden" />
        )}

        <span className="text-base leading-none shrink-0">{page.icon}</span>
        <span className="flex-1 truncate">{page.title}</span>

        {/* Nest hint on drag-over */}
        {dropPosition === 'on' && (
          <CornerDownRight className="size-3 text-accent shrink-0" />
        )}

        <Tooltip>
          <TooltipTrigger asChild>
            <button
              onClick={(e) => { e.stopPropagation(); onDelete(); }}
              className="hidden group-hover:block p-0.5 rounded hover:bg-destructive/20 text-sidebar-text-muted hover:text-destructive transition-colors shrink-0"
              aria-label="Delete page"
            >
              <Trash2 className="size-[13px]" />
            </button>
          </TooltipTrigger>
          <TooltipContent side="right">Delete</TooltipContent>
        </Tooltip>
      </div>

      {/* Drop indicator line below */}
      {dropPosition === 'below' && (
        <div className="h-0.5 bg-accent rounded-full mx-2" />
      )}

      {/* Children */}
      {expanded && hasChildren && (
        <div>
          {page.children.map((childId) => {
            const childPage = pages[childId];
            if (!childPage) return null;
            return (
              <PageItem
                key={childId}
                pageId={childId}
                depth={depth + 1}
                isActive={currentPageId === childId}
                currentPageId={currentPageId}
                onNavigate={() => router.push(`/workspace/${childId}`)}
                onDelete={() => deletePage(childId)}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
