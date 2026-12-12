import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { Provider } from '@/src/components';

import 'glisse/styles.css';
import './globals.css';

export const metadata: Metadata = { title: 'Booknote' };

interface RootLayoutProps {
  children: ReactNode;
}

const RootLayout = ({ children }: RootLayoutProps) => (
  <html data-theme='light' lang='ru'>
    <body>
      <div
        aria-hidden='true'
        className='pointer-events-none fixed inset-0 bg-backdrop'
        data-glisse-backdrop=''
      />
      <Provider>{children}</Provider>
    </body>
  </html>
);

export default RootLayout;
