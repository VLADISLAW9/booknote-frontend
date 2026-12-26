'use client';

import { Calendar, ShapesIcon } from 'lucide-react';

import { useLibraryBook } from '@/app/(private)/(hooks)';
import { BookCover } from '@/app/(private)/books/(components)/BookCover/BookCover';
import { AnimatedNumber } from '@/src/components/AnimatedNumber/AnimatedNumber';
import { Card } from '@/src/components/ui/card';

import { getReadingPercentage } from '../(helpers)';
import { ChangeProgressButton } from './(components)/ChangeProgressButton/ChangeProgressButton';
import { useCoverTransition } from './(hooks)/useCoverTransition';
import BookLoading from './loading';

const BookPage = () => {
  const book = useLibraryBook();
  const coverRef = useCoverTransition({
    id: book?.id,
    finished: !!book?.totalPages && book.currentPage === book.totalPages
  });
  if (!book) return <BookLoading />;

  const readingPercentage = getReadingPercentage({
    currentPage: book.currentPage,
    totalPages: book.totalPages
  });

  const finishedAtDate = book.finishedAt
    ? new Date(book.finishedAt).toLocaleDateString('ru-RU', {
        day: '2-digit',
        month: 'long',
        year: 'numeric'
      })
    : null;

  const startedAtDate = book.startedAt
    ? new Date(book.startedAt).toLocaleDateString('ru-RU', {
        day: '2-digit',
        month: 'long',
        year: 'numeric'
      })
    : null;

  return (
    <>
      <div className='grid justify-items-center gap-3 pb-6 text-center'>
        <BookCover
          ref={coverRef}
          alt={book.title}
          className='relative h-[300px] max-w-full rounded-[18px] object-cover shadow-[0_12px_28px_-10px_#183b3566]'
          cover={book.cover}
          height={300}
          width={200}
        />
        <h1>{book.title}</h1>
        <p className='mt-2.5 text-muted'>{book.author}</p>
      </div>
      <Card className='grid gap-4 rounded-3xl p-4.5 min-[481px]:p-6'>
        <h2>Прогресс чтения</h2>
        <div className='flex flex-wrap justify-between gap-2.5'>
          {book.totalPages > 0 && (
            <strong>
              <AnimatedNumber value={readingPercentage} />% прочитано
            </strong>
          )}
          <span className='text-muted'>
            {book.totalPages > 0 ? (
              <>
                <AnimatedNumber value={book.currentPage} /> / {book.totalPages} страниц
              </>
            ) : book.currentPage > 0 ? (
              <>
                Текущая страница: <AnimatedNumber value={book.currentPage} />
              </>
            ) : (
              'Количество страниц не указано'
            )}
          </span>
        </div>
        {book.totalPages > 0 && (
          <progress
            aria-label='Прогресс чтения'
            className='reading-progress'
            max={100}
            value={readingPercentage}
          />
        )}
        <div>
          <ChangeProgressButton book={book} />
        </div>
      </Card>
      <div className='mt-6 grid grid-cols-2 gap-4'>
        <Card className='rounded-3xl p-4.5 min-[481px]:p-6 [&_p]:mt-4' tint='#f7dcea'>
          <ShapesIcon aria-hidden='true' />
          <p>Жанр</p>
          <strong>{book.genre || 'Не указан'}</strong>
        </Card>
        {startedAtDate && (
          <Card className='rounded-3xl p-4.5 min-[481px]:p-6 [&_p]:mt-4' tint='#f8e3cc'>
            <Calendar aria-hidden='true' />
            <p>Начало</p>
            <strong>{startedAtDate}</strong>
          </Card>
        )}
        {finishedAtDate && (
          <Card className='rounded-3xl p-4.5 min-[481px]:p-6 [&_p]:mt-4' tint='#dceaf8'>
            <Calendar aria-hidden='true' />
            <p>Завершение</p>
            <strong>{finishedAtDate}</strong>
          </Card>
        )}
      </div>
      <h2 className='mt-7 mb-4'>Аннотация</h2>
      <Card className='rounded-3xl p-4.5 wrap-anywhere whitespace-pre-wrap min-[481px]:p-6'>
        <p>{book.annotation || 'Аннотация отсутствует'}</p>
      </Card>
    </>
  );
};

export default BookPage;
