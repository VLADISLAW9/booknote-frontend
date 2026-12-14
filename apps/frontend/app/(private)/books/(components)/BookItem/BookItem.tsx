import Image from 'next/image';
import Link from 'next/link';

import { Card } from '@/src/components/ui/card';
import { ROUTES } from '@/src/utils/constants';

import { getReadingPercentage } from '../../(helpers)';

interface BookItemProps {
  author: string;
  cover?: string | null;
  currentPage: number;
  finishedAt?: string | null;
  id: string;
  title: string;
  totalPages: number;
}

export const BookItem = ({
  author,
  title,
  cover,
  finishedAt,
  id,
  currentPage,
  totalPages
}: BookItemProps) => {
  const readingPercentage = getReadingPercentage({ currentPage, totalPages });
  const finishedAtDate = finishedAt
    ? new Date(finishedAt).toLocaleDateString('ru-RU', { day: '2-digit', month: 'long' })
    : null;

  return (
    <Link className='min-w-0 rounded-3xl' href={ROUTES.BOOK(id)}>
      <Card className='flex h-full flex-col gap-2.5 rounded-3xl p-3'>
        <Image
          unoptimized
          alt={title}
          className='block h-[190px] w-full rounded-2xl object-cover min-[481px]:h-60'
          height={300}
          src={cover || '/book-cover.svg'}
          width={200}
        />
        <h2 className='truncate text-base'>{title}</h2>
        <p className='text-muted'>{author}</p>
        {totalPages > 0 && (
          <progress
            aria-label={`Прогресс чтения: ${title}`}
            className='reading-progress'
            max={100}
            value={readingPercentage}
          />
        )}
        <p className='text-[0.85rem]'>
          {readingPercentage === 100
            ? `Прочитано${finishedAtDate ? ` ${finishedAtDate}` : ''}`
            : totalPages > 0
              ? `${readingPercentage}% прочитано`
              : currentPage > 0
                ? `Текущая страница: ${currentPage}`
                : 'Количество страниц не указано'}
        </p>
      </Card>
    </Link>
  );
};
