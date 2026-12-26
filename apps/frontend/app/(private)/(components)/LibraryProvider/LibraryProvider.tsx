'use client';

import type { ReactNode } from 'react';

import { useIsomorphicLayoutEffect } from '@siberiacancode/reactuse';
import { usePathname } from 'next/navigation';
import { useRef, useState } from 'react';

import { ScrollArea } from '@/src/components/ui/scroll-area';
import { Toaster } from '@/src/components/ui/sonner';
import { ROUTES } from '@/src/utils/constants';

import type { Change } from '../../(helpers)/offlineLibrary';
import type { CoverOrigin } from '../../(hooks)/useLibraryNavigation';

import { LibraryContext } from '../../(hooks)/useLibraryNavigation';
import { OfflineContext } from '../../(hooks)/useOffline';
import { Header } from '../Header/Header';
import { Navigation } from '../Navigation/Navigation';
import { useLibrarySync } from './hooks';

interface LibraryProviderProps {
  children: ReactNode;
  initialPending?: Change[];
  shell?: boolean;
}

export const LibraryProvider = ({
  children,
  initialPending = [],
  shell = false
}: LibraryProviderProps) => {
  const sync = useLibrarySync({ initialPending, shell });
  const [href, setHref] = useState<string>(ROUTES.BOOKS);
  const pathname = usePathname();
  const viewportRef = useRef<HTMLDivElement>(null);
  const coverOriginRef = useRef<CoverOrigin | null>(null);
  const scrollTopRef = useRef(0);

  useIsomorphicLayoutEffect(() => {
    if (pathname !== ROUTES.BOOKS && viewportRef.current) viewportRef.current.scrollTop = 0;
  }, [pathname]);

  return (
    <OfflineContext value={sync}>
      <LibraryContext value={{ coverOriginRef, href, setHref, scrollTopRef, viewportRef }}>
        <div className='relative h-dvh [&:has([data-deck-focused=true])>:is(header,nav)]:blur-[2.5px] motion-safe:[&>:is(header,nav)]:transition-[filter] motion-safe:[&>:is(header,nav)]:duration-500'>
          <Header />
          <Toaster position='top-center' />
          <ScrollArea className='h-full' viewportRef={viewportRef}>
            <main className='mx-auto w-full max-w-[760px] px-4 min-[481px]:px-6 pt-[calc(6.5rem+env(safe-area-inset-top))] pb-[calc(7rem+env(safe-area-inset-bottom))]'>
              {children}
            </main>
          </ScrollArea>
          <Navigation />
        </div>
      </LibraryContext>
    </OfflineContext>
  );
};
