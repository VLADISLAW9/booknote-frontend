'use client';

import { usePathname } from 'next/navigation';

import { ROUTES } from '@/src/utils/constants';

import { useLibrary } from '../../(hooks)';
import BookEditPage from '../../books/[id]/edit/page';
import BookPage from '../../books/[id]/page';
import BooksAddPage from '../../books/add/page';
import BooksPage from '../../books/page';
import DeckPage from '../../deck/page';
import { LocalProfile } from '../../profile/(components)/LocalProfile/LocalProfile';

export const LibraryRoutes = () => {
  const path = usePathname();
  const books = useLibrary();
  if (path === ROUTES.DECK) return <DeckPage />;
  if (path === ROUTES.BOOK_ADD) return <BooksAddPage />;
  if (path === ROUTES.PROFILE) return <LocalProfile />;
  const id = path.split('/')[2];
  if (!id) return <BooksPage />;
  if (!books.some((book) => book.id === id)) return <p>Этой книги нет на устройстве.</p>;
  if (path === ROUTES.BOOK_EDIT(id)) return <BookEditPage key={id} />;
  return <BookPage key={id} />;
};
