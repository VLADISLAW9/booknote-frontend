import { useDocumentVisibility } from '@siberiacancode/reactuse';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';

import { getApiBooksChanges, getApiBooksChangesQueryKey } from '@/generated/api';
import { withSession } from '@/src/utils/api/session';

import { libraryQuery } from '../../../books/(helpers)';

interface LibraryUpdatesParams {
  online: boolean;
  pending: boolean;
  userId?: string;
}

export const useLibraryUpdates = ({ online, pending, userId }: LibraryUpdatesParams) => {
  const client = useQueryClient();
  const visible = useDocumentVisibility() === 'visible';
  const appliedRef = useRef<string | undefined>(undefined);
  const { data: revision } = useQuery({
    queryKey: [getApiBooksChangesQueryKey, userId],
    enabled: !!userId && visible && online,
    queryFn: async ({ queryKey, signal }) => {
      const since = client.getQueryData<string>(queryKey);
      const response = await withSession(() =>
        getApiBooksChanges({ query: { since }, config: { signal, cache: 'no-store' } })
      );
      if (!response.data.success) throw new Error('Сервер недоступен');
      return response.data.data.revision;
    },
    retry: false,
    refetchInterval: ({ state }) => {
      if (state.fetchStatus === 'fetching') return false;
      return state.status === 'error' ? 30_000 : 500;
    }
  });

  // An update can arrive before our own write response. Reconcile once the queue drains.
  useEffect(() => {
    if (!revision || !online || !visible || pending) return;
    const previous = appliedRef.current;
    appliedRef.current = revision;
    if (previous && revision !== previous)
      void client.invalidateQueries({ queryKey: libraryQuery.queryKey });
  }, [client, online, pending, revision, visible]);
};
