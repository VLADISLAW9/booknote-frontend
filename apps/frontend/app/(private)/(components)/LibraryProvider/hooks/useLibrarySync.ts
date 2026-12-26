import { ResponseError } from '@siberiacancode/fetches';
import { useDocumentEvent, useOnline, useWindowEvent } from '@siberiacancode/reactuse';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useEffectEvent, useRef, useState } from 'react';

import type { BookResponseDto } from '@/generated/api';

import { postApiBooksSync } from '@/generated/api';
import { withSession } from '@/src/utils/api/session';
import { MOBILE_BUILD, MOBILE_SIGNED_IN, ROUTES } from '@/src/utils/constants';

import type { Change } from '../../../(helpers)/offlineLibrary';

import {
  applyBook,
  OWNER_KEY,
  readLibrary,
  saveSnapshot,
  updateStoredLibrary
} from '../../../(helpers)/offlineLibrary';
import { useLibraryCache } from '../../../(hooks)/useLibraryCache';
import { libraryQuery } from '../../../books/(helpers)';
import { useLibraryUpdates } from './useLibraryUpdates';

interface SyncParams {
  initialPending: Change[];
  shell: boolean;
}

type SyncStatus = 'idle' | 'login' | 'saving' | 'storage' | 'unavailable' | 'waiting';

const sendChange = async (change: Change) => {
  const { id, userId, before, after } = change;
  const response = await withSession(() =>
    postApiBooksSync({
      body: { id, userId, before, after },
      config: { signal: AbortSignal.timeout(12_000) }
    })
  );
  if (!response.data.success) throw new Error('Не удалось сохранить книгу');
  return response.data.data.book;
};

export const useLibrarySync = ({ initialPending, shell }: SyncParams) => {
  const online = useOnline();
  const { data, error } = useQuery({
    ...libraryQuery,
    // Recover from a failed read even when the network interface never went offline.
    refetchInterval: (query) => (online && query.state.error ? 15_000 : false)
  });
  const library = useLibraryCache();
  const [pending, setPending] = useState(initialPending);
  const [restored, setRestored] = useState(shell);
  const [status, setStatus] = useState<SyncStatus>('idle');
  const [deferred, setDeferred] = useState<string[]>([]);
  const [retry, setRetry] = useState(0);
  const busyRef = useRef(false);
  const retryDelayRef = useRef(1000);
  const ownerRef = useRef<string | undefined>(undefined);
  useLibraryUpdates({ online, pending: !!pending.length, userId: data?.userId });
  // Preserve order within one book while allowing unrelated changes to sync.
  const next = pending.find((change) => !deferred.includes(change.id));

  useEffect(() => {
    if (!data) return;
    if (ownerRef.current && ownerRef.current !== data.userId) {
      window.location.replace(MOBILE_BUILD ? MOBILE_SIGNED_IN : ROUTES.BOOKS);
      return;
    }
    const activate = !shell && !ownerRef.current;
    ownerRef.current = data.userId;
    let active = true;
    saveSnapshot(data, activate)
      .then((saved) => {
        if (active && saved) setPending(saved.pending);
      })
      .catch(() => {
        if (active) setStatus('storage');
      })
      .finally(() => {
        if (active) setRestored(true);
      });
    return () => {
      active = false;
    };
  }, [data, shell]);

  const retrySync = () => {
    retryDelayRef.current = 1000;
    setDeferred([]);
    setRetry((value) => value + 1);
  };
  useWindowEvent('storage', (event) => {
    if (event.key === OWNER_KEY && event.newValue !== ownerRef.current) {
      window.location.replace(event.newValue ? ROUTES.BOOKS : ROUTES.AUTH);
    }
  });
  useWindowEvent('pageshow', (event) => {
    if (event.persisted && localStorage.getItem(OWNER_KEY) !== ownerRef.current)
      window.location.reload();
  });
  useWindowEvent('online', retrySync);
  useDocumentEvent('visibilitychange', () => {
    if (!document.hidden) retrySync();
  });

  const sync = useEffectEvent(async () => {
    if (!next || busyRef.current || !navigator.onLine || next.userId !== data?.userId) return;
    busyRef.current = true;
    setStatus('saving');
    try {
      const current = await readLibrary();
      if (current?.userId !== next.userId) {
        setStatus('login');
        return;
      }
      if (current.pending.find((change) => !deferred.includes(change.id))?.key !== next.key) {
        setPending(current.pending);
        setStatus('idle');
        return;
      }
      const book = await sendChange(next);
      const saved = await updateStoredLibrary(next.userId, (stored) => ({
        ...stored,
        books: applyBook(stored.books, next.id, book),
        pending: stored.pending.filter((item) => item.key !== next.key)
      }));
      await library.apply(next.userId, next.id, book);
      retryDelayRef.current = 1000;
      setPending(saved.pending);
      setStatus('idle');
    } catch (error) {
      const code = error instanceof ResponseError ? error.response.status : 0;
      if (code === 401 || code === 403) setStatus('login');
      else if (code === 404) setStatus('unavailable');
      else if (code === 409 || code === 400 || code === 413) {
        // Keep this book queued without blocking uploads for other books.
        setDeferred((ids) => [...ids, next.id]);
        setStatus('waiting');
      } else setStatus('waiting');
    } finally {
      busyRef.current = false;
    }
  });

  useEffect(() => {
    if (!online || !restored) return;
    void sync();
  }, [next?.key, data?.userId, retry, online, restored]);

  const blocked = !next && pending.length > 0;
  useEffect(() => {
    if (!online || (!blocked && status !== 'waiting' && status !== 'unavailable')) return;
    // Wi-Fi can stay connected while the server is unreachable. Retry without an online event.
    const delay = status === 'unavailable' ? 300_000 : blocked ? 30_000 : retryDelayRef.current;
    const timer = window.setTimeout(() => {
      retryDelayRef.current = Math.min(delay * 2, 30_000);
      setDeferred([]);
      setRetry((value) => value + 1);
    }, delay);
    return () => window.clearTimeout(timer);
  }, [online, blocked, status]);

  const save = async (before: BookResponseDto | null, after: BookResponseDto | null) => {
    const book = after ?? before;
    if (!book || !data || book.userId !== data.userId) throw new Error('Нет доступа к книге');
    const change: Change = {
      id: book.id,
      userId: book.userId,
      before,
      after,
      key: crypto.randomUUID()
    };
    // Commit locally before navigation, even on a fast connection. A killed WebView
    // can then replay the same UUID without creating a second book.
    if (status === 'storage' && online && !pending.length) {
      const confirmed = await sendChange(change);
      await library.apply(book.userId, book.id, confirmed);
      return;
    }
    const saved = await updateStoredLibrary(book.userId, (stored) => ({
      ...stored,
      pending: [...stored.pending, change]
    }));
    setPending(saved.pending);
  };

  let visibleStatus = status;
  if (error instanceof ResponseError && error.response.status === 401) visibleStatus = 'login';
  else if ((error || blocked) && status === 'idle') visibleStatus = 'waiting';

  return {
    data,
    online,
    pending,
    restored,
    status: visibleStatus,
    localNavigation: shell || MOBILE_BUILD,
    save
  };
};
