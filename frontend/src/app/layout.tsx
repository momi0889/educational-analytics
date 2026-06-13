import type { Metadata } from 'next';
import './globals.css';
import { ThemeProvider } from '@/context/ThemeContext';
import { LanguageProvider } from '@/context/LanguageContext';
import { NotificationProvider } from '@/context/NotificationContext';
import ToastContainer from '@/components/ui/Toast';

export const metadata: Metadata = {
  title: 'EduAnalytics — Smart Education Platform',
  description: 'BTEC Level 6 Capstone — Analytical Indicator System for Educational Decision-Making'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider>
          <LanguageProvider>
            <NotificationProvider>
              {children}
              <ToastContainer />
            </NotificationProvider>
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
