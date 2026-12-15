import type { loadBooks } from '../../(helpers)';

interface BookCountProps {
  booksPromise: ReturnType<typeof loadBooks>;
}

export const BookCount = async ({ booksPromise }: BookCountProps) => {
  const books = await booksPromise;
  return <p className='mt-2.5 text-muted'>Обретение покоя на страницах {books.length} книг</p>;
};
