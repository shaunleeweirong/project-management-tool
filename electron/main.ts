import {
  app,
  BrowserWindow,
  protocol,
  net,
  session,
} from 'electron';
import path from 'path';
import dotenv from 'dotenv';
import { registerStoreHandlers } from './store-handlers';
import { registerAuthHandlers } from './auth-handlers';
import { registerCalendarHandlers } from './calendar-handlers';
import { registerFileHandlers, getFileFromProtocol } from './file-handlers';
import { createAppMenu } from './menu';
import { initAutoUpdater } from './updater';

const isDev = !app.isPackaged;

// Load environment variables
if (isDev) {
  // In dev, load from project root .env.local or .env
  dotenv.config({ path: path.join(__dirname, '..', '.env.local') });
  dotenv.config({ path: path.join(__dirname, '..', '.env') });
} else {
  // In production, load from resources directory
  dotenv.config({ path: path.join(process.resourcesPath, '.env') });
}

let mainWindow: BrowserWindow | null = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    titleBarStyle: 'hiddenInset',
    trafficLightPosition: { x: 16, y: 18 },
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
    show: false,
  });

  mainWindow.once('ready-to-show', () => {
    mainWindow?.show();
  });

  if (isDev) {
    mainWindow.loadURL('http://localhost:3000');
    // mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadURL('app://./index.html');
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// Register custom protocols
protocol.registerSchemesAsPrivileged([
  ...(!isDev
    ? [
        {
          scheme: 'app',
          privileges: {
            standard: true,
            secure: true,
            supportFetchAPI: true,
            corsEnabled: true,
          },
        },
      ]
    : []),
  {
    scheme: 'pm-file',
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      corsEnabled: true,
    },
  },
]);

app.whenReady().then(() => {
  // Register custom protocol handler for production
  if (!isDev) {
    protocol.handle('app', (request) => {
      const url = new URL(request.url);
      let filePath = url.pathname;

      // Default to index.html for SPA routing
      const staticDir = path.join(__dirname, '..', 'out');

      // Try the exact path first
      let fullPath = path.join(staticDir, filePath);

      // If no extension, try .html, then fallback to index.html (SPA)
      if (!path.extname(filePath)) {
        const htmlPath = fullPath + '.html';
        try {
          return net.fetch(`file://${htmlPath}`);
        } catch {
          // fallback to index.html for SPA routing
          fullPath = path.join(staticDir, 'index.html');
        }
      }

      return net.fetch(`file://${fullPath}`);
    });
  }

  // Register pm-file:// protocol handler for uploaded files
  protocol.handle('pm-file', (request) => {
    const url = new URL(request.url);
    // URL format: pm-file://<id>/<filename>
    const id = url.hostname;
    const filename = url.pathname.slice(1); // remove leading /
    const filePath = getFileFromProtocol(id, filename);
    if (!filePath) {
      return new Response('Not found', { status: 404 });
    }
    return net.fetch(`file://${filePath}`);
  });

  // Set CSP headers
  session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
    callback({
      responseHeaders: {
        ...details.responseHeaders,
        'Content-Security-Policy': [
          isDev
            ? "default-src 'self' http://localhost:* ws://localhost:*; script-src 'self' 'unsafe-inline' 'unsafe-eval' http://localhost:*; style-src 'self' 'unsafe-inline'; img-src 'self' data: https: pm-file:; connect-src 'self' http://localhost:* ws://localhost:* https://www.googleapis.com https://oauth2.googleapis.com pm-file:;"
            : "default-src 'self' app:; script-src 'self' 'unsafe-inline' app:; style-src 'self' 'unsafe-inline' app:; img-src 'self' data: https: app: pm-file:; connect-src 'self' app: https://www.googleapis.com https://oauth2.googleapis.com pm-file:;",
        ],
      },
    });
  });

  // Register IPC handlers
  registerStoreHandlers();
  registerAuthHandlers();
  registerCalendarHandlers();
  registerFileHandlers();

  // Create native menu
  createAppMenu();

  // Create the window
  createWindow();

  // Init auto-updater in production
  if (!isDev) {
    initAutoUpdater();
  }

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

