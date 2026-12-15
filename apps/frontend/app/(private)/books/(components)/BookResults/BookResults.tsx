import type { loadBooks } from '../../(helpers)';

import { BookItem } from '../BookItem/BookItem';

interface BookResultsProps {
  booksPromise: ReturnType<typeof loadBooks>;
  filtered: boolean;
}

export const BookResults = async ({ booksPromise, filtered }: BookResultsProps) => {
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
