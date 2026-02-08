import { autoUpdater } from 'electron-updater';
import log from 'electron-log';
import { dialog, BrowserWindow } from 'electron';

export function initAutoUpdater() {
  log.transports.file.level = 'info';
  autoUpdater.logger = log;

  autoUpdater.on('update-available', () => {
    log.info('Update available. Downloading...');
  });

  autoUpdater.on('update-downloaded', () => {
    const mainWindow = BrowserWindow.getAllWindows()[0];
    if (!mainWindow) return;

    dialog
      .showMessageBox(mainWindow, {
        type: 'info',
        title: 'Update Ready',
        message: 'A new version has been downloaded. Restart to apply the update?',
        buttons: ['Restart Now', 'Later'],
        defaultId: 0,
      })
      .then(({ response }) => {
        if (response === 0) {
          autoUpdater.quitAndInstall();
        }
      });
  });

  autoUpdater.on('error', (err) => {
    log.error('Auto-updater error:', err);
  });

  // Check for updates after a short delay
  setTimeout(() => {
    autoUpdater.checkForUpdates().catch((err) => {
      log.error('Failed to check for updates:', err);
    });
  }, 5000);
}
