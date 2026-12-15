import { Suspense } from 'react';

import type { BooksQuery } from './(helpers)';

import {
  BookCount,
  BookCountSkeleton,
  BookListSkeleton,
  BookResults,
  BookSearchInput
} from './(components)';
import { loadBooks } from './(helpers)';

interface BooksPageProps {
  searchParams: Promise<BooksQuery>;
}

const BooksPage = async ({ searchParams }: BooksPageProps) => {
  const { readingStatus, title } = await searchParams;
  const query = { readingStatus, title: title?.trim() };
  const queryKey = JSON.stringify(query);
  const booksPromise = loadBooks(query);

  return (
    <>
      <h1>Ваша библиотека</h1>
      <Suspense key={queryKey} fallback={<BookCountSkeleton />}>
        <BookCount booksPromise={booksPromise} />
      </Suspense>
      <BookSearchInput />
      <Suspense key={`${queryKey}-results`} fallback={<BookListSkeleton />}>
        <BookResults booksPromise={booksPromise} filtered={Boolean(query.title || readingStatus)} />
      </Suspense>
    </>
  );
};

export default BooksPage;
