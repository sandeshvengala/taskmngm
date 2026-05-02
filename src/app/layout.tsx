import type { Metadata } from 'next';
import { Space_Grotesk, Inter } from 'next/font/google';

import './globals.css';
import { SiteHeader } from '@/components/site-header';

const displayFont = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-display',
});

const bodyFont = Inter({
  subsets: ['latin'],
  variable: '--font-body',
});

export const metadata: Metadata = {
  title: 'TaskFlow',
  description: 'A full-stack task management app with authentication and CRUD tasks.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${displayFont.variable} ${bodyFont.variable}`}>
      <body className="min-h-screen text-slate-50 antialiased">
        <SiteHeader />
        {children}
      </body>
    </html>
  );
}
