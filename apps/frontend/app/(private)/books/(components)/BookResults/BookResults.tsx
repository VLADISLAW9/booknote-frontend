import { SearchXIcon } from 'lucide-react';
import Link from 'next/link';

import type { BookResponseDto } from '@/generated/api';

import { Button } from '@/src/components/ui/button';
import {
  EmptyState,
  EmptyStateDescription,
  EmptyStateTitle
} from '@/src/components/ui/empty-state';
import { ROUTES } from '@/src/utils/constants';

import { BookItem } from '../BookItem/BookItem';

interface BookResultsProps {
  books: BookResponseDto[];
}

export const BookResults = ({ books }: BookResultsProps) => {
  if (!books.length) {
    return (
      <EmptyState className='mt-7 gap-3 rounded-3xl p-6'>
        <SearchXIcon aria-hidden='true' className='size-9 text-muted' strokeWidth={1.5} />
        <EmptyStateTitle role='status'>Книг не найдено</EmptyStateTitle>
        <EmptyStateDescription>
          Попробуйте другое название или измените фильтр.
        </EmptyStateDescription>
        <Button asChild variant='liquid'>
          <Link replace href={ROUTES.BOOKS} scroll={false}>
            Сбросить поиск и фильтры
          </Link>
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
