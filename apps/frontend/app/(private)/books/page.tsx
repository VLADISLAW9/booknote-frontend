import { Suspense } from 'react';

import type { ReadingStatus } from '@/generated/api';

import { getApiBooks } from '@/generated/api';

import { BookItem, BookSearchInput } from './(components)';
import { BookCountSkeleton, BookListSkeleton } from './(components)/LibrarySkeleton';

interface BooksPageProps {
  searchParams: Promise<{
    readingStatus?: ReadingStatus;
    title?: string;
  }>;
}

const loadBooks = async (query: Awaited<BooksPageProps['searchParams']>) => {
  const response = await getApiBooks({ query });
  if (!response.data.success) throw new Error('Не удалось загрузить библиотеку');
  return response.data.data;
};

interface BookResultsProps {
  booksPromise: ReturnType<typeof loadBooks>;
}

const BookCount = async ({ booksPromise }: BookResultsProps) => {
  const books = await booksPromise;
  return <p className='mt-2.5 text-muted'>Обретение покоя на страницах {books.length} книг</p>;
};

const BookResults = async ({
  booksPromise,
  filtered
}: BookResultsProps & { filtered: boolean }) => {
  const books = await booksPromise;

  return (
    <>
      {!books.length && (
        <p role='status'>
          {filtered
            ? 'По этим условиям книг не найдено.'
            : 'Библиотека пока пуста. Добавьте первую книгу.'}
        </p>
      )}
      <div className='mt-7 grid grid-cols-2 gap-3 min-[481px]:gap-5'>
        {books.map((book) => (
          <BookItem
            key={book.id}
            author={book.author}
            cover={book.cover}
            currentPage={book.currentPage}
            finishedAt={book.finishedAt}
            id={book.id}
            title={book.title}
            totalPages={book.totalPages}
          />
        ))}
      </div>
    </>
  );
};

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
