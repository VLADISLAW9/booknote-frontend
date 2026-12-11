import type { ReadingStatus } from '@/generated/api';

import { getApiBooks } from '@/generated/api';

import { BookItem, SearchInput } from './(components)';

const READING_STATUSES: string[] = ['Не прочитано', 'Прочитано', 'Читаю'];

const isReadingStatus = (value?: string): value is ReadingStatus =>
  value !== undefined && READING_STATUSES.includes(value);

interface BooksPageProps {
  searchParams: Promise<{
    readingStatus?: string;
    title?: string;
  }>;
}

const BooksPage = async ({ searchParams }: BooksPageProps) => {
  const params = await searchParams;

  const getApiBooksResponse = await getApiBooks({
    query: {
      readingStatus: isReadingStatus(params.readingStatus) ? params.readingStatus : undefined,
      title: params.title?.trim() || undefined
    }
  });

  const books = getApiBooksResponse.data.success ? getApiBooksResponse.data.data : [];

  return (
    <>
      <h1>Ваша библиотека</h1>
      <p className='muted'>Обретение покоя на страницах {books.length} книг</p>
      <SearchInput />
      <div className='book-grid'>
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
