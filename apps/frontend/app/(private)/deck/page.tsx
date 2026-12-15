import Link from 'next/link';

import { Button } from '@/src/components/ui/button';
import {
  EmptyState,
  EmptyStateDescription,
  EmptyStateTitle
} from '@/src/components/ui/empty-state';
import { ROUTES } from '@/src/utils/constants';

import { loadBooks } from '../books/(helpers)';
import { BookDeck } from './(components)';
import { shuffleBooks } from './(helpers)';

export const dynamic = 'force-dynamic';

const DeckPage = async () => {
  const books = await loadBooks({ readingStatus: 'Не прочитано' });
  const deck = shuffleBooks(books);

  return (
    <section className='mx-auto max-w-sm text-center'>
      <h1>Что почитать?</h1>
      {deck.length ? (
        <BookDeck key={JSON.stringify(deck.map((book) => book.id))} books={deck} />
      ) : (
        <EmptyState className='mt-8 gap-3 rounded-3xl p-6'>
          <EmptyStateTitle>Колода пуста</EmptyStateTitle>
          <EmptyStateDescription>Добавьте книгу со статусом «Не прочитано».</EmptyStateDescription>
          <Button asChild variant='default'>
            <Link href={ROUTES.BOOK_ADD}>Добавить книгу</Link>
          </Button>
        </EmptyState>
      )}
    </section>
  );
};
export default DeckPage;
