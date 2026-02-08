import { app, Menu, BrowserWindow } from 'electron';

function getMainWindow(): BrowserWindow | undefined {
  return BrowserWindow.getFocusedWindow() || BrowserWindow.getAllWindows()[0] || undefined;
}

export function createAppMenu() {
  const template: Electron.MenuItemConstructorOptions[] = [
    {
      label: app.name,
      submenu: [
        { role: 'about' },
        { type: 'separator' },
        { role: 'services' },
        { type: 'separator' },
        { role: 'hide' },
        { role: 'hideOthers' },
        { role: 'unhide' },
        { type: 'separator' },
        { role: 'quit' },
      ],
    },
    {
      label: 'File',
      submenu: [
        {
          label: 'New Document',
          accelerator: 'CmdOrCtrl+N',
          click: () => {
            getMainWindow()?.webContents.send('menu:action', 'new-document');
          },
        },
        {
          label: 'New Board',
          accelerator: 'CmdOrCtrl+Shift+B',
          click: () => {
            getMainWindow()?.webContents.send('menu:action', 'new-board');
          },
        },
        {
          label: 'New Table',
          accelerator: 'CmdOrCtrl+Shift+T',
          click: () => {
            getMainWindow()?.webContents.send('menu:action', 'new-table');
          },
        },
        {
          label: 'New Calendar',
          accelerator: 'CmdOrCtrl+Shift+L',
          click: () => {
            getMainWindow()?.webContents.send('menu:action', 'new-calendar');
          },
        },
        { type: 'separator' },
        { role: 'close' },
      ],
    },
    {
      label: 'Edit',
      submenu: [
        { role: 'undo' },
        { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' },
        { role: 'selectAll' },
      ],
    },
    {
      label: 'View',
      submenu: [
        {
          label: 'Toggle Sidebar',
          accelerator: 'CmdOrCtrl+\\',
          click: () => {
            getMainWindow()?.webContents.send('menu:action', 'toggle-sidebar');
          },
        },
        {
          label: 'Search',
          accelerator: 'CmdOrCtrl+K',
          click: () => {
            getMainWindow()?.webContents.send('menu:action', 'search');
          },
        },
        { type: 'separator' },
        { role: 'reload' },
        { role: 'forceReload' },
        { role: 'toggleDevTools' },
        { type: 'separator' },
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        { role: 'zoomOut' },
        { type: 'separator' },
        { role: 'togglefullscreen' },
      ],
    },
    {
      label: 'Window',
      submenu: [
        { role: 'minimize' },
        { role: 'zoom' },
        { type: 'separator' },
        { role: 'front' },
      ],
    },
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}
