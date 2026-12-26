'use client';

import { useMount, useWindowEvent } from '@siberiacancode/reactuse';
import { onlineManager, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Suspense, useState } from 'react';

import { ROUTES } from '@/src/utils/constants';

import type { Change } from '../(private)/(helpers)/offlineLibrary';

import { LibraryProvider } from '../(private)/(components)';
import { LibraryRoutes } from '../(private)/(components)/LibraryRoutes/LibraryRoutes';
import { readLibrary } from '../(private)/(helpers)/offlineLibrary';
import { libraryQuery } from '../(private)/books/(helpers)';

const OfflinePage = () => {
  const [client] = useState(() => new QueryClient());
  const [pending, setPending] = useState<Change[] | null>();
  useWindowEvent('online', () => {
    if (pending === null) window.location.replace(ROUTES.BOOKS);
  });
  useMount(() => {
    readLibrary()
      .then((stored) => {
        if (!stored) {
          setPending(null);
          return;
        }
        if (window.location.pathname === '/offline')
          window.history.replaceState(null, '', ROUTES.BOOKS);
        const { books, userId } = stored;
        onlineManager.setOnline(navigator.onLine);
        client.setQueryData(libraryQuery.queryKey, { books, userId }, { updatedAt: 0 });
        setPending(stored.pending);
      })
      .catch(() => setPending(null));
  });

  if (!pending) {
    return (
      <main className='relative mx-auto grid min-h-dvh max-w-sm content-center justify-items-center gap-4 px-6 text-center'>
        <h1>Booknote</h1>
        {pending === null ? (
          <p>Для первой загрузки библиотеки нужен интернет. Ждём подключения…</p>
        ) : (
          <p role='status'>Открываем библиотеку…</p>
        )}
      </main>
    );
  }

  return (
    <QueryClientProvider client={client}>
      <LibraryProvider shell initialPending={pending}>
        <Suspense fallback={<p role='status'>Открываем библиотеку…</p>}>
          <LibraryRoutes />
        </Suspense>
      </LibraryProvider>
    </QueryClientProvider>
  );
};

export default OfflinePage;
