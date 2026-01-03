import type { Metadata } from 'next';
import { FluentProvider, webLightTheme } from '@fluentui/react-components';
import './globals.css';
import { AuthProvider } from '@/components/auth/AuthProvider';
import { Navigation } from '@/components/layout/Navigation';

export const metadata: Metadata = {
  title: 'PT of the City - Internal Portal',
  description: 'Hiring, Staffing, Billing, Insurance & Analytics Platform',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <FluentProvider theme={webLightTheme}>
          <AuthProvider>
            <div className="flex h-screen">
              <Navigation />
              <main className="flex-1 overflow-y-auto bg-gray-50">
                {children}
              </main>
            </div>
          </AuthProvider>
        </FluentProvider>
      </body>
    </html>
  );
}
