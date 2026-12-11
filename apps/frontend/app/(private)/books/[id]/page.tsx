import { Glass, Progress, Toolbar } from 'glisse';
import { Calendar, ShapesIcon } from 'lucide-react';
import Image from 'next/image';
import { notFound } from 'next/navigation';

import { getApiBookById } from '@/generated/api';
import { ROUTES } from '@/src/utils/constants';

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
      <Toolbar
        items={[
          [{ label: 'Назад', href: ROUTES.BOOKS }],
          'spacer',
          [{ label: 'Изменить', href: ROUTES.BOOK_EDIT(book.id) }]
        ]}
        aria-label='Действия с книгой'
      />
      <div className='book-heading'>
        <Image
          unoptimized
          alt={book.title}
          className='detail-cover'
          height={300}
          src={book.cover || '/book-cover.svg'}
          width={200}
        />
        <h1>{book.title}</h1>
        <p className='muted'>{book.author}</p>
      </div>
      <Glass className='surface progress-panel' variant='regular'>
        <h2>Прогресс чтения</h2>
        <div className='progress-summary'>
          <strong>{readingPercentage}% прочитано</strong>
          <span className='muted'>
            {book.currentPage} / {book.totalPages} страниц
          </span>
        </div>
        <Progress aria-label='Прогресс чтения' max={100} value={readingPercentage} />
      </Glass>
      <div className='progress-action'>
        <ChangeProgressButton currentPage={book.currentPage} totalPages={book.totalPages} />
      </div>
      <div className='metadata-grid'>
        <Glass className='surface metadata-card' tint='#f7dcea' variant='regular'>
          <ShapesIcon aria-hidden='true' />
          <p>Жанр</p>
          <strong>{book.genre}</strong>
        </Glass>
        {startedAtDate && (
          <Glass className='surface metadata-card' tint='#f8e3cc' variant='regular'>
            <Calendar aria-hidden='true' />
            <p>Начало</p>
            <strong>{startedAtDate}</strong>
          </Glass>
        )}
        {finishedAtDate && (
          <Glass className='surface metadata-card' tint='#dceaf8' variant='regular'>
            <Calendar aria-hidden='true' />
            <p>Завершение</p>
            <strong>{finishedAtDate}</strong>
          </Glass>
        )}
      </div>
      <h2 className='section-title'>Аннотация</h2>
      <Glass className='surface annotation' variant='regular'>
        <p>{book.annotation || 'Аннотация отсутствует'}</p>
      </Glass>
    </>
  );
};

export default BookPage;
