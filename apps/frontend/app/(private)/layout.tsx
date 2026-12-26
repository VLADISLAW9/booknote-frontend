import type { ReactNode } from 'react';

import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';

import { QueryProvider } from '@/src/components/Provider';

import { LibraryProvider } from './(components)';
import { libraryQuery } from './books/(helpers)';

interface PrivateLayoutProps {
  children: ReactNode;
}

export const dynamic = 'force-dynamic';

const PrivateLayout = ({ children }: PrivateLayoutProps) => {
  const client = new QueryClient();
  void client.prefetchQuery(libraryQuery);
  const state = dehydrate(client, {
    shouldDehydrateQuery: (query) => query.state.status !== 'error'
  });

  return (
    <QueryProvider>
      <HydrationBoundary state={state}>
        <LibraryProvider>{children}</LibraryProvider>
      </HydrationBoundary>
    </QueryProvider>
  );
};

export default PrivateLayout;
