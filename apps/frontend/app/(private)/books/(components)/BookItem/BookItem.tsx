import { Glass, Progress } from 'glisse';
import Image from 'next/image';
import Link from 'next/link';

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
    <Link className='book-link' href={ROUTES.BOOK(id)}>
      <Glass interactive className='book-card' variant='regular'>
        <Image
          unoptimized
          alt={title}
          className='book-cover'
          height={300}
          src={cover || '/book-cover.svg'}
          width={200}
        />
        <h2 className='book-title'>{title}</h2>
        <p className='muted'>{author}</p>
        <Progress aria-label={`Прогресс чтения: ${title}`} max={100} value={readingPercentage} />
        <p className='book-caption'>
          {readingPercentage === 100
            ? `Прочитано${finishedAtDate ? ` ${finishedAtDate}` : ''}`
            : `${readingPercentage}% прочитано`}
        </p>
      </Glass>
    </Link>
  );
};
