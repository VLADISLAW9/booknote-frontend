'use client';

import { memo, useRef } from 'react';

import { LibraryLink } from '@/app/(private)/(components)/LibraryLink/LibraryLink';
import { useLibraryNavigation } from '@/app/(private)/(hooks)/useLibraryNavigation';
import { BookCover } from '@/app/(private)/books/(components)/BookCover/BookCover';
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

export const BookItem = memo(
  ({ author, title, cover, finishedAt, id, currentPage, totalPages }: BookItemProps) => {
    const imageRef = useRef<HTMLImageElement>(null);
    const { coverOriginRef } = useLibraryNavigation();
    const readingPercentage = getReadingPercentage({ currentPage, totalPages });
    const finishedAtDate = finishedAt
      ? new Date(finishedAt).toLocaleDateString('ru-RU', { day: '2-digit', month: 'long' })
      : null;

    return (
      <LibraryLink
        className='min-w-0 rounded-3xl motion-safe:transition-transform motion-safe:duration-150 motion-safe:active:scale-[.98]'
        href={ROUTES.BOOK(id)}
        onClick={(event) => {
          if (!imageRef.current || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
            return;
          coverOriginRef.current = {
            id,
            rect: imageRef.current.getBoundingClientRect(),
            time: performance.now()
          };
        }}
      >
        <Card className='flex h-full flex-col gap-2.5 rounded-3xl p-3'>
          <BookCover
            ref={imageRef}
            alt={title}
            className='block h-[190px] w-full rounded-2xl object-cover min-[481px]:h-60'
            cover={cover}
            height={300}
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
      </LibraryLink>
    );
  }
);
