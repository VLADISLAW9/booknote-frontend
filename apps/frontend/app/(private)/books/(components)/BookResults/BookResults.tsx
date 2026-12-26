import { SearchXIcon } from 'lucide-react';

import type { BookResponseDto } from '@/generated/api';

import { Button } from '@/src/components/ui/button';
import {
  EmptyState,
  EmptyStateDescription,
  EmptyStateTitle
} from '@/src/components/ui/empty-state';

import { BookItem } from '../BookItem/BookItem';

interface BookResultsProps {
  books: BookResponseDto[];
  onReset: () => void;
}

export const BookResults = ({ books, onReset }: BookResultsProps) => {
  if (!books.length) {
    return (
      <EmptyState className='mt-7 gap-3 rounded-3xl p-6'>
        <SearchXIcon aria-hidden='true' className='size-9 text-muted' strokeWidth={1.5} />
        <EmptyStateTitle role='status'>Книг не найдено</EmptyStateTitle>
        <EmptyStateDescription>
          Попробуйте другое название или измените фильтр.
        </EmptyStateDescription>
        <Button variant='liquid' onClick={onReset}>
          Сбросить поиск и фильтры
        </Button>
      </EmptyState>
    );
  }

  return (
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
  );
};
