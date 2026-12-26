import { useMutationState, useSuspenseQuery } from '@tanstack/react-query';
import { notFound, redirect, usePathname } from 'next/navigation';

import { deleteApiBookByIdMutationKey } from '@/generated/api';

import { projectBooks } from '../(helpers)/offlineLibrary';
import { libraryQuery } from '../books/(helpers)';
import { useLibraryNavigation } from './useLibraryNavigation';
import { useOffline } from './useOffline';

export const progressMutationKey = ['book-progress'];

export const useLibrary = () => {
  const { data } = useSuspenseQuery(libraryQuery);
  const { pending } = useOffline();
  const books = projectBooks(data, pending);
  const updates = useMutationState({
    filters: { mutationKey: progressMutationKey, status: 'pending' },
    select: (mutation) => ({
      id: mutation.options.mutationKey?.[1],
      page: mutation.state.variables
    })
  });
  if (!updates.length) return books;
  return books.map((book) => {
    const page = updates.find((update) => update.id === book.id)?.page;
    return typeof page === 'number' ? { ...book, currentPage: page } : book;
  });
};

export const useLibraryBook = () => {
  const id = usePathname().split('/')[2];
  const book = useLibrary().find((item) => item.id === id);
  const { href } = useLibraryNavigation();
  const { restored } = useOffline();
  const deletions = useMutationState({
    filters: { mutationKey: [deleteApiBookByIdMutationKey, id] },
    select: (mutation) => mutation.state.status
  });
  if (!book && deletions.some((status) => status !== 'error')) redirect(href);
  // The server does not know about books created offline until the queue is restored.
  if (!book && !restored) return undefined;
  if (!book) notFound();
  return book;
};
