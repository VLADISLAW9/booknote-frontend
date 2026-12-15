import type { BooksQuery } from './(helpers)';

import { BookCount, BookResults, BookSearchInput, EmptyLibrary } from './(components)';
import { loadBooks } from './(helpers)';

interface BooksPageProps {
  searchParams: Promise<BooksQuery>;
}

const BooksPage = async ({ searchParams }: BooksPageProps) => {
  const params = await searchParams;
  const title = params.title?.trim();
  const books = await loadBooks({ readingStatus: params.readingStatus, title });

  if (!books.length && !title && !params.readingStatus) return <EmptyLibrary />;

  return (
    <>
      <h1>Ваша библиотека</h1>
      <BookCount count={books.length} />
      <BookSearchInput />
      <BookResults books={books} />
    </>
  );
};

export default BooksPage;
