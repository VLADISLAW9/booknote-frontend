import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';

import { Provider } from '@/src/components';

import './globals.css';

export const metadata: Metadata = {
  title: 'Booknote',
  appleWebApp: { capable: true, title: 'Booknote', statusBarStyle: 'default' },
  icons: { apple: '/booknote-180.png', icon: '/booknote-192.png' }
};

export const viewport: Viewport = {
  themeColor: '#eaf3ed',
  viewportFit: 'cover'
};

interface RootLayoutProps {
  children: ReactNode;
}

const RootLayout = ({ children }: RootLayoutProps) => (
  <html data-theme='light' lang='ru'>
    <body>
      <div aria-hidden='true' className='pointer-events-none fixed inset-0 bg-backdrop' />
      <Provider>{children}</Provider>
    </body>
  </html>
);

export default RootLayout;
