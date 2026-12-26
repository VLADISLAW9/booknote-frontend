'use client';

import { LibraryLink } from '@/app/(private)/(components)/LibraryLink/LibraryLink';
import { Button } from '@/src/components/ui/button';
import {
  EmptyState,
  EmptyStateDescription,
  EmptyStateTitle
} from '@/src/components/ui/empty-state';
import { ROUTES } from '@/src/utils/constants';

import { useLibrary } from '../(hooks)';
import { BookDeck } from './(components)';

const DeckPage = () => {
  const books = useLibrary().filter((book) => book.readingStatus === 'Не прочитано');

  return (
    <section className='text-center'>
      <h1>Что почитать?</h1>
      {books.length ? (
        <BookDeck key={JSON.stringify(books.map((book) => book.id))} books={books} />
      ) : (
        <EmptyState className='mx-auto mt-8 max-w-sm gap-3 rounded-3xl p-6'>
          <EmptyStateTitle>Колода пуста</EmptyStateTitle>
          <EmptyStateDescription>Добавьте книгу со статусом «Не прочитано».</EmptyStateDescription>
          <Button asChild variant='default'>
            <LibraryLink href={ROUTES.BOOK_ADD}>Добавить книгу</LibraryLink>
          </Button>
        </EmptyState>
      )}
    </section>
  );
};
export default DeckPage;
