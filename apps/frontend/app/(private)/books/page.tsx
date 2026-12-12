import type { ReadingStatus } from '@/generated/api';

import { getApiBooks } from '@/generated/api';

import { BookItem, BookSearchInput } from './(components)';

interface BooksPageProps {
  searchParams: Promise<{
    readingStatus?: ReadingStatus;
    title?: string;
  }>;
}

const BooksPage = async ({ searchParams }: BooksPageProps) => {
  const { readingStatus, title } = await searchParams;

  const getApiBooksResponse = await getApiBooks({
    query: {
      readingStatus,
      title: title?.trim()
    }
  });

  if (!getApiBooksResponse.data.success) {
    throw new Error('Не удалось загрузить библиотеку');
  }

  const books = getApiBooksResponse.data.data;

  return (
    <>
      <h1>Ваша библиотека</h1>
      <p className='mt-2.5 text-muted'>Обретение покоя на страницах {books.length} книг</p>
      <BookSearchInput />
      {!books.length && (
        <p role='status'>
          {title?.trim() || readingStatus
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

export default BooksPage;
