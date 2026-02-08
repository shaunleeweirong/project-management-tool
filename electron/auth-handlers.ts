import { ipcMain, shell, safeStorage, BrowserWindow } from 'electron';
import http from 'http';
import { URL } from 'url';
import { store } from './store-handlers';

const GOOGLE_CLIENT_ID = process.env.AUTH_GOOGLE_ID || '';
const GOOGLE_CLIENT_SECRET = process.env.AUTH_GOOGLE_SECRET || '';
const SCOPES = 'openid email profile https://www.googleapis.com/auth/calendar.readonly';
const REDIRECT_PORT = 48321;
const REDIRECT_URI = `http://localhost:${REDIRECT_PORT}/callback`;

interface TokenData {
  access_token: string;
  refresh_token?: string;
  expires_at: number;
  id_token?: string;
}

interface UserInfo {
  name?: string;
  email?: string;
  image?: string;
}

interface TokenResponse {
  access_token: string;
  refresh_token?: string;
  expires_in?: number;
  id_token?: string;
  error?: string;
  error_description?: string;
}

interface UserInfoResponse {
  name?: string;
  email?: string;
  picture?: string;
}

function encryptToken(data: TokenData): string {
  if (safeStorage.isEncryptionAvailable()) {
    const encrypted = safeStorage.encryptString(JSON.stringify(data));
    return encrypted.toString('base64');
  }
  return JSON.stringify(data);
}

function decryptToken(): TokenData | null {
  const raw = store.get('auth-token') as string | undefined;
  if (!raw) return null;
  try {
    if (safeStorage.isEncryptionAvailable()) {
      const decrypted = safeStorage.decryptString(Buffer.from(raw, 'base64'));
      return JSON.parse(decrypted);
    }
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

async function exchangeCodeForTokens(code: string): Promise<TokenData> {
  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: GOOGLE_CLIENT_ID,
      client_secret: GOOGLE_CLIENT_SECRET,
      redirect_uri: REDIRECT_URI,
      grant_type: 'authorization_code',
    }),
  });

  const data = (await response.json()) as TokenResponse;
  if (!response.ok) {
    throw new Error(data.error_description || data.error || 'Token exchange failed');
  }

  const expiresIn = typeof data.expires_in === 'number' ? data.expires_in : 3600;

  return {
    access_token: data.access_token,
    refresh_token: data.refresh_token,
    expires_at: Math.floor(Date.now() / 1000) + expiresIn,
    id_token: data.id_token,
  };
}

async function refreshAccessToken(refreshToken: string): Promise<TokenData> {
  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: GOOGLE_CLIENT_ID,
      client_secret: GOOGLE_CLIENT_SECRET,
      grant_type: 'refresh_token',
      refresh_token: refreshToken,
    }),
  });

  const data = (await response.json()) as TokenResponse;
  if (!response.ok) {
    throw new Error(data.error_description || data.error || 'Token refresh failed');
  }

  const expiresIn = typeof data.expires_in === 'number' ? data.expires_in : 3600;

  return {
    access_token: data.access_token,
    refresh_token: data.refresh_token || refreshToken,
    expires_at: Math.floor(Date.now() / 1000) + expiresIn,
  };
}

async function fetchUserInfo(accessToken: string): Promise<UserInfo> {
  const response = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!response.ok) return {};
  const data = (await response.json()) as UserInfoResponse;
  return {
    name: data.name,
    email: data.email,
    image: data.picture,
  };
}

export async function getValidAccessToken(): Promise<string | null> {
  const tokenData = decryptToken();
  if (!tokenData) return null;

  // Token still valid
  if (Date.now() < tokenData.expires_at * 1000) {
    return tokenData.access_token;
  }

  // Try refresh
  if (!tokenData.refresh_token) return null;

  try {
    const refreshed = await refreshAccessToken(tokenData.refresh_token);
    store.set('auth-token', encryptToken(refreshed));
    return refreshed.access_token;
  } catch {
    return null;
  }
}

function sendSessionToRenderer(session: unknown) {
  const windows = BrowserWindow.getAllWindows();
  for (const win of windows) {
    win.webContents.send('auth:session-changed', session);
  }
}

export function registerAuthHandlers() {
  ipcMain.handle('auth:sign-in', async () => {
    return new Promise<void>((resolve, reject) => {
      const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
      authUrl.searchParams.set('client_id', GOOGLE_CLIENT_ID);
      authUrl.searchParams.set('redirect_uri', REDIRECT_URI);
      authUrl.searchParams.set('response_type', 'code');
      authUrl.searchParams.set('scope', SCOPES);
      authUrl.searchParams.set('access_type', 'offline');
      authUrl.searchParams.set('prompt', 'consent');

      const server = http.createServer(async (req, res) => {
        try {
          const reqUrl = new URL(req.url || '', `http://localhost:${REDIRECT_PORT}`);
          if (reqUrl.pathname !== '/callback') {
            res.writeHead(404);
            res.end('Not found');
            return;
          }

          const code = reqUrl.searchParams.get('code');
          const error = reqUrl.searchParams.get('error');

          if (error || !code) {
            res.writeHead(200, { 'Content-Type': 'text/html' });
            res.end('<html><body><h2>Authentication failed</h2><p>You can close this window.</p></body></html>');
            server.close();
            reject(new Error(error || 'No authorization code'));
            return;
          }

          // Exchange code for tokens
          const tokenData = await exchangeCodeForTokens(code);
          store.set('auth-token', encryptToken(tokenData));

          // Fetch user info
          const userInfo = await fetchUserInfo(tokenData.access_token);
          store.set('auth-user', userInfo);

          res.writeHead(200, { 'Content-Type': 'text/html' });
          res.end('<html><body><h2>Authentication successful!</h2><p>You can close this window and return to the app.</p></body></html>');

          server.close();

          // Notify renderer
          sendSessionToRenderer({
            user: userInfo,
          });

          resolve();
        } catch (err) {
          res.writeHead(500, { 'Content-Type': 'text/html' });
          res.end('<html><body><h2>Error</h2><p>Authentication failed.</p></body></html>');
          server.close();
          reject(err);
        }
      });

      server.listen(REDIRECT_PORT, () => {
        shell.openExternal(authUrl.toString());
      });

      // Timeout after 5 minutes
      setTimeout(() => {
        server.close();
        reject(new Error('Authentication timed out'));
      }, 5 * 60 * 1000);
    });
  });

  ipcMain.handle('auth:sign-out', async () => {
    store.delete('auth-token');
    store.delete('auth-user');
    sendSessionToRenderer(null);
  });

  ipcMain.handle('auth:get-session', async () => {
    const tokenData = decryptToken();
    if (!tokenData) return null;

    const userInfo = store.get('auth-user') as UserInfo | undefined;

    // Check if token needs refresh
    if (Date.now() >= tokenData.expires_at * 1000) {
      if (!tokenData.refresh_token) {
        return { user: userInfo, error: 'RefreshTokenError' };
      }
      try {
        const refreshed = await refreshAccessToken(tokenData.refresh_token);
        store.set('auth-token', encryptToken(refreshed));
      } catch {
        return { user: userInfo, error: 'RefreshTokenError' };
      }
    }

    return { user: userInfo };
  });

  ipcMain.handle('app:get-version', () => {
    const { app } = require('electron');
    return app.getVersion();
  });
}
