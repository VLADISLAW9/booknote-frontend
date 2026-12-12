import { useDebounceCallback, useUnmount } from '@siberiacancode/reactuse';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

export const useBookSearchInput = () => {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const [title, setTitle] = useState(() => params.get('title') ?? '');
  const [status, setStatus] = useState(() => params.get('readingStatus') ?? '');

  const pendingQueryRef = useRef<string | null>(null);
  const queryString = params.toString();

  const update = (text: string, filter: string) => {
    const next = new URLSearchParams(params);
    if (text.trim()) next.set('title', text.trim());
    else next.delete('title');
    if (filter) next.set('readingStatus', filter);
    else next.delete('readingStatus');
    const query = next.toString();
    pendingQueryRef.current = query === queryString ? null : query;
    router.replace(pathname + (query ? `?${query}` : '') + window.location.hash, { scroll: false });
  };

  const delayedUpdate = useDebounceCallback(update, 400);
  useUnmount(delayedUpdate.cancel);

  useEffect(() => {
    const ownUpdate = pendingQueryRef.current === queryString;
    pendingQueryRef.current = null;

    if (ownUpdate) return;
    delayedUpdate.cancel();
    const current = new URLSearchParams(queryString);

    setTitle(current.get('title') ?? '');
    setStatus(current.get('readingStatus') ?? '');
  }, [delayedUpdate, queryString]);

  const onTitleUpdate = (value: string) => {
    setTitle(value);
    delayedUpdate(value, status);
  };

  const onReadingStatusUpdate = (value: string) => {
    delayedUpdate.cancel();
    setStatus(value);
    update(title, value);
  };

  return {
    state: { title, status },
    functions: { onTitleUpdate, onReadingStatusUpdate }
  };
};
