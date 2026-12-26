import { useQueryClient } from '@tanstack/react-query';

import type { BookResponseDto } from '@/generated/api';

import { applyBook } from '../(helpers)/offlineLibrary';
import { libraryQuery } from '../books/(helpers)';

export const useLibraryCache = () => {
  const client = useQueryClient();
  const { queryKey } = libraryQuery;
  const apply = async (userId: string, id: string, book: BookResponseDto | null) => {
    await client.cancelQueries({ queryKey });
    client.setQueryData(
      queryKey,
      (library) =>
        library?.userId === userId
          ? { userId, books: applyBook(library.books, id, book) }
          : library,
      {
        updatedAt: client.getQueryState(queryKey)?.dataUpdatedAt
      }
    );
  };

  return {
    apply,
    refresh: () => client.invalidateQueries({ queryKey, refetchType: 'all' })
  };
};
