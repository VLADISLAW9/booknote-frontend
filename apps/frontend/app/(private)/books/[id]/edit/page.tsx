'use client';

import { useLibraryBook, useOffline } from '@/app/(private)/(hooks)';

import { BookForm } from '../../(components)';
import BookEditLoading from './loading';

const BookEditPage = () => {
  const book = useLibraryBook();
  const { restored } = useOffline();
  if (!book || !restored) return <BookEditLoading />;

  return <BookForm key={book.id} action='edit' initialValues={book} />;
};

export default BookEditPage;
