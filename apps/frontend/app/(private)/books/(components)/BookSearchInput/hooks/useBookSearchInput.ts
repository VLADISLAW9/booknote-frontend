import { useIsomorphicLayoutEffect, useWindowEvent } from '@siberiacancode/reactuse';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';

import { useLibraryNavigation } from '@/app/(private)/(hooks)/useLibraryNavigation';
import { ROUTES } from '@/src/utils/constants';

import { READING_STATUS_FILTERS } from '../constants';

const readFilters = (params: URLSearchParams) => ({
  title: params.get('title') ?? '',
  status:
    READING_STATUS_FILTERS.find((filter) => filter.value === params.get('readingStatus'))?.value ??
    ''
});

export const useBookSearchInput = () => {
  const params = useSearchParams();
  const [state, setState] = useState(() => readFilters(params));
  const { setHref } = useLibraryNavigation();
  useIsomorphicLayoutEffect(() => {
    setHref(window.location.pathname + window.location.search);
  }, [setHref]);

  useWindowEvent('popstate', () => {
    if (window.location.pathname !== ROUTES.BOOKS) return;
    setState(readFilters(new URLSearchParams(window.location.search)));
    setHref(window.location.pathname + window.location.search);
  });

  const update = (title: string, status: string) => {
    const url = new URL(window.location.href);
    if (title.trim()) url.searchParams.set('title', title.trim());
    else url.searchParams.delete('title');
    if (status) url.searchParams.set('readingStatus', status);
    else url.searchParams.delete('readingStatus');
    setState({ title, status });
    const href = url.pathname + url.search;
    setHref(href);
    window.history.replaceState(null, '', href + url.hash);
  };

  return {
    state,
    functions: {
      onTitleUpdate: (title: string) => update(title, state.status),
      onReadingStatusUpdate: (status: string) => update(state.title, status),
      reset: () => update('', '')
    }
  };
};
