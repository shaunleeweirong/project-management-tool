import type { Metadata } from 'next';
import { ThemeProvider } from 'next-themes';
import { TooltipProvider } from '@/components/ui/tooltip';
import { AuthSessionProvider } from '@/components/calendar/session-provider';
import { AuthProvider } from '@/lib/auth-context';
import { ElectronBodyClass } from '@/components/layout/electron-body-class';
import './globals.css';

export const metadata: Metadata = {
  title: 'Project Manager',
  description: 'Notion-like project management tool',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ElectronBodyClass />
        <AuthSessionProvider>
          <AuthProvider>
            <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
              <TooltipProvider>
                {children}
              </TooltipProvider>
            </ThemeProvider>
          </AuthProvider>
        </AuthSessionProvider>
      </body>
    </html>
  );
}
