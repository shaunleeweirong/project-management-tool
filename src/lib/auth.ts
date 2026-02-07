import NextAuth from 'next-auth';
import Google from 'next-auth/providers/google';
import type { NextAuthConfig } from 'next-auth';

export const authConfig: NextAuthConfig = {
  providers: [
    Google({
      authorization: {
        params: {
          scope: 'openid email profile https://www.googleapis.com/auth/calendar.readonly',
          access_type: 'offline',
          prompt: 'consent',
        },
      },
    }),
  ],
  callbacks: {
    async jwt({ token, account }) {
      // Initial sign-in: persist tokens from the OAuth response
      if (account) {
        return {
          ...token,
          access_token: account.access_token,
          refresh_token: account.refresh_token,
          expires_at: account.expires_at,
        };
      }

      // Token still valid
      if (token.expires_at && Date.now() < token.expires_at * 1000) {
        return token;
      }

      // Token expired — attempt refresh
      if (!token.refresh_token) {
        return { ...token, error: 'RefreshTokenError' as const };
      }

      try {
        const response = await fetch('https://oauth2.googleapis.com/token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({
            client_id: process.env.AUTH_GOOGLE_ID!,
            client_secret: process.env.AUTH_GOOGLE_SECRET!,
            grant_type: 'refresh_token',
            refresh_token: token.refresh_token,
          }),
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error ?? 'refresh failed');
        }

        const expiresIn =
          typeof data.expires_in === 'number' ? data.expires_in : 3600;

        return {
          ...token,
          access_token: data.access_token,
          expires_at: Math.floor(Date.now() / 1000) + expiresIn,
          // Google may rotate the refresh token
          refresh_token: data.refresh_token ?? token.refresh_token,
          error: undefined,
        };
      } catch {
        return { ...token, error: 'RefreshTokenError' as const };
      }
    },

    async session({ session, token }) {
      // Only expose the error field to the client — access token stays server-side
      if (token.error) {
        session.error = token.error;
      }
      return session;
    },
  },
};

export const { handlers, auth, signIn, signOut } = NextAuth(authConfig);
