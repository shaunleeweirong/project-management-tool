import { useWorkspaceStore } from '@/stores/workspace-store';
import { usePageStore } from '@/stores/page-store';
import { generateId } from './id';

export function seedSampleData() {
  const workspace = useWorkspaceStore.getState();
  if (workspace.initialized) return;

  // 1. Getting Started document
  const docId = workspace.createPage('document', null, 'Getting Started');

  // 2. Project Board
  const boardId = workspace.createPage('board', null, 'Project Board');
  const boardPage = usePageStore.getState().pages[boardId];
  if (boardPage?.board) {
    const columns = boardPage.board.columns;
    const todoCol = columns[0];
    const inProgressCol = columns[1];
    const doneCol = columns[2];

    // Add sample cards
    usePageStore.getState().addCard(boardId, todoCol.id, {
      title: 'Research competitor features',
      description: 'Analyze top 5 competitors and document their key features',
      labels: [{ id: generateId(), text: 'Research', color: '#3b82f6' }],
      dueDate: null,
      checklist: [],
      priority: 'medium',
    });

    usePageStore.getState().addCard(boardId, todoCol.id, {
      title: 'Design system setup',
      description: 'Set up colors, typography, and spacing tokens',
      labels: [{ id: generateId(), text: 'Design', color: '#8b5cf6' }],
      dueDate: null,
      checklist: [
        { id: generateId(), text: 'Color palette', completed: false },
        { id: generateId(), text: 'Typography scale', completed: false },
      ],
      priority: 'high',
    });

    usePageStore.getState().addCard(boardId, inProgressCol.id, {
      title: 'Build authentication flow',
      description: 'Implement login, signup, and password reset',
      labels: [{ id: generateId(), text: 'Engineering', color: '#22c55e' }],
      dueDate: null,
      checklist: [],
      priority: 'high',
    });

    usePageStore.getState().addCard(boardId, doneCol.id, {
      title: 'Project setup',
      description: 'Initialize repository and configure CI/CD',
      labels: [{ id: generateId(), text: 'DevOps', color: '#f97316' }],
      dueDate: null,
      checklist: [],
      priority: 'low',
    });
  }

  // 3. Team Directory table
  const tableId = workspace.createPage('table', null, 'Team Directory');
  const tablePage = usePageStore.getState().pages[tableId];
  if (tablePage?.table) {
    const cols = tablePage.table.columns;
    const nameCol = cols[0];
    const statusCol = cols[1];

    // Add a role column
    usePageStore.getState().addTableColumn(tableId, { name: 'Role', type: 'text' });

    const updatedPage = usePageStore.getState().pages[tableId];
    const roleCol = updatedPage?.table?.columns[2];

    // Add sample rows
    for (let i = 0; i < 3; i++) {
      usePageStore.getState().addTableRow(tableId);
    }

    const latestPage = usePageStore.getState().pages[tableId];
    if (latestPage?.table) {
      const rows = latestPage.table.rows;
      const names = ['Alice Johnson', 'Bob Smith', 'Carol Williams'];
      const statuses = ['In Progress', 'Done', 'Todo'];
      const roles = ['Frontend Engineer', 'Backend Engineer', 'Product Designer'];

      rows.forEach((row, i) => {
        usePageStore.getState().updateCell(tableId, row.id, nameCol.id, names[i]);
        usePageStore.getState().updateCell(tableId, row.id, statusCol.id, statuses[i]);
        if (roleCol) {
          usePageStore.getState().updateCell(tableId, row.id, roleCol.id, roles[i]);
        }
      });
    }
  }

  // 4. Team Calendar
  const calendarId = workspace.createPage('calendar', null, 'Team Calendar');
  const today = new Date();
  const baseDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());

  usePageStore.getState().addEvent(calendarId, {
    title: 'Sprint Planning',
    description: 'Plan the upcoming sprint',
    date: baseDate.toISOString(),
    time: '10:00',
    endTime: '11:00',
    color: '#3b82f6',
  });

  const tomorrow = new Date(baseDate);
  tomorrow.setDate(tomorrow.getDate() + 1);
  usePageStore.getState().addEvent(calendarId, {
    title: 'Design Review',
    description: 'Review new mockups',
    date: tomorrow.toISOString(),
    time: '14:00',
    endTime: '15:00',
    color: '#8b5cf6',
  });

  const nextWeek = new Date(baseDate);
  nextWeek.setDate(nextWeek.getDate() + 5);
  usePageStore.getState().addEvent(calendarId, {
    title: 'Team Retro',
    description: 'Sprint retrospective',
    date: nextWeek.toISOString(),
    time: '16:00',
    endTime: '17:00',
    color: '#22c55e',
  });

  workspace.setInitialized(true);
}
