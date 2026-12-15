import type { ReactNode } from 'react';

import { ScrollArea } from '@/src/components/ui/scroll-area';
import { Toaster } from '@/src/components/ui/sonner';

import { Header, Navigation } from './(components)';

interface PrivateLayoutProps {
  children: ReactNode;
}

const PrivateLayout = ({ children }: PrivateLayoutProps) => (
  <div className='relative h-dvh'>
    <Header />
    <Toaster position='top-center' />
    <ScrollArea className='h-full'>
      <main className='mx-auto w-full max-w-[760px] px-4 min-[481px]:px-6 pt-[calc(6.5rem+env(safe-area-inset-top))] pb-[calc(7rem+env(safe-area-inset-bottom))]'>
        {children}
      </main>
    </ScrollArea>
    <Navigation />
  </div>
);

export default PrivateLayout;
