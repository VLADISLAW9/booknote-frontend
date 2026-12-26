import { queryOptions } from '@tanstack/react-query';

import { getApiAuthMe, getApiBooks, getApiBooksQueryKey } from '@/generated/api';
import { withSession } from '@/src/utils/api/session';

import type { Library } from '../../(helpers)/offlineLibrary';

export const libraryQuery = queryOptions({
  queryKey: [getApiBooksQueryKey, 'library'],
  queryFn: async ({ signal }): Promise<Library> => {
    const response = await withSession(() => getApiBooks({ config: { signal } }));
    if (!response.data.success) throw new Error('Не удалось загрузить библиотеку');
    const books = response.data.data;
    const owner = books[0]?.userId;
    if (owner) return { books, userId: owner };
    const me = await withSession(() => getApiAuthMe({ config: { signal } }));
    if (!me.data.success) throw new Error('Не удалось загрузить профиль');
    return { books, userId: me.data.data.id };
  },
  refetchOnReconnect: 'always',
  refetchOnWindowFocus: 'always',
  staleTime: 5 * 60_000,
  gcTime: typeof window === 'undefined' ? Infinity : 30 * 60_000
});
