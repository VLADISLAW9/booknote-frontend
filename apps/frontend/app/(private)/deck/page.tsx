'use client';

import { LibraryLink } from '@/app/(private)/(components)/LibraryLink/LibraryLink';
import { Button } from '@/src/components/ui/button';
import {
  EmptyState,
  EmptyStateDescription,
  EmptyStateTitle
} from '@/src/components/ui/empty-state';
import { cn } from '@/src/lib/utils';
import { ROUTES } from '@/src/utils/constants';

import { useLibrary } from '../(hooks)';
import { BookDeck } from './(components)';

const DeckPage = () => {
  const books = useLibrary().filter((book) => book.readingStatus === 'Не прочитано');

  return (
    <section
      className={cn(
        'group text-center',
        books.length > 0 &&
          'max-sm:grid max-sm:min-h-[calc(100dvh-13.5rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))] max-sm:grid-rows-[minmax(3rem,auto)_auto_1fr] max-sm:[@media(min-height:40rem)]:grid-rows-[1fr_auto_1fr] max-sm:justify-items-center'
      )}
    >
      <h1 className='self-center group-has-[[data-deck-focused=true]]:blur-[2.5px] motion-safe:transition-[filter] motion-safe:duration-500'>
        Что почитать?
      </h1>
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
