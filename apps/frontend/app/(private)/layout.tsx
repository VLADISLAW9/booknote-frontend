import type { ReactNode } from 'react';

import { ScrollArea } from '@/src/components/ui/scroll-area';

import { Header, Navigation } from './(components)';

interface PrivateLayoutProps {
  children: ReactNode;
}

const PrivateLayout = ({ children }: PrivateLayoutProps) => (
  <div className='relative h-dvh'>
    <Header />
    <ScrollArea className='h-full'>
      <main className='mx-auto w-full max-w-[760px] px-4 min-[481px]:px-6 pt-26 pb-28'>
        {children}
      </main>
    </ScrollArea>
    <Navigation />
  </div>
);

export default PrivateLayout;
