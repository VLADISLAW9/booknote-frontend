import { Calendar, ShapesIcon } from 'lucide-react';
import Image from 'next/image';
import { notFound } from 'next/navigation';

import { getApiBookById } from '@/generated/api';
import { Card } from '@/src/components/ui/card';

import { getReadingPercentage } from '../(helpers)';
import { ChangeProgressButton } from './(components)/ChangeProgressButton/ChangeProgressButton';

interface BookPageParams {
  id: string;
}

interface BookPageProps {
  params: Promise<BookPageParams>;
}

const BookPage = async (props: BookPageProps) => {
  const params = await props.params;
  const getApiBookByIdResponse = await getApiBookById({ path: { id: params.id } });

  const book = getApiBookByIdResponse.data.success ? getApiBookByIdResponse.data.data : null;

  if (!book) return notFound();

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
        <Image
          unoptimized
          alt={book.title}
          className='h-[300px] max-w-full rounded-[18px] object-cover'
          height={300}
          src={book.cover || '/book-cover.svg'}
          width={200}
        />
        <h1>{book.title}</h1>
        <p className='mt-2.5 text-muted'>{book.author}</p>
      </div>
      <Card className='grid gap-4 rounded-3xl p-4.5 min-[481px]:p-6'>
        <h2>Прогресс чтения</h2>
        <div className='flex flex-wrap justify-between gap-2.5'>
          {book.totalPages > 0 && <strong>{readingPercentage}% прочитано</strong>}
          <span className='text-muted'>
            {book.totalPages > 0
              ? `${book.currentPage} / ${book.totalPages} страниц`
              : book.currentPage > 0
                ? `Текущая страница: ${book.currentPage}`
                : 'Количество страниц не указано'}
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
          <ChangeProgressButton currentPage={book.currentPage} totalPages={book.totalPages} />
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
