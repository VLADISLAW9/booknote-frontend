'use client';

import { useLibrary, useLibraryPosition } from '../(hooks)';
import { BookCount, BookResults, BookSearchInput, EmptyLibrary } from './(components)';
import { useBookSearchInput } from './(components)/BookSearchInput/hooks';

const BooksPage = () => {
  const books = useLibrary();
  useLibraryPosition();
  const { state, functions } = useBookSearchInput();
  const search = state.title.trim().toLowerCase();
  const results = books.filter(
    (book) =>
      (!state.status || book.readingStatus === state.status) &&
      (!search ||
        [book.title, book.author, book.genre].some((value) => value.toLowerCase().includes(search)))
  );

  if (!books.length) return <EmptyLibrary />;

  return (
    <>
      <h1>Ваша библиотека</h1>
      <BookCount count={results.length} />
      <BookSearchInput functions={functions} state={state} />
      <BookResults books={results} onReset={functions.reset} />
    </>
  );
};

export default BooksPage;
