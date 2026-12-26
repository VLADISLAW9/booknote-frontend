import type { RefObject } from 'react';

import { useEventListener, useIsomorphicLayoutEffect } from '@siberiacancode/reactuse';
import { createContext, use } from 'react';

export interface CoverOrigin {
  id: string;
  rect: DOMRect;
  time: number;
}

interface LibraryNavigation {
  coverOriginRef: RefObject<CoverOrigin | null>;
  href: string;
  scrollTopRef: RefObject<number>;
  viewportRef: RefObject<HTMLDivElement | null>;
  setHref: (href: string) => void;
}

export const LibraryContext = createContext<LibraryNavigation | null>(null);

export const useLibraryNavigation = () => {
  const navigation = use(LibraryContext);
  if (!navigation) throw new Error('LibraryProvider is missing');
  return navigation;
};

// Restore only once the real list has mounted. The loading skeleton is shorter.
export const useLibraryPosition = () => {
  const { scrollTopRef, viewportRef } = useLibraryNavigation();
  useIsomorphicLayoutEffect(() => {
    if (viewportRef.current) viewportRef.current.scrollTop = scrollTopRef.current;
  }, [scrollTopRef, viewportRef]);

  useEventListener(viewportRef, 'scroll', () => {
    if (viewportRef.current) scrollTopRef.current = viewportRef.current.scrollTop;
  });
};
