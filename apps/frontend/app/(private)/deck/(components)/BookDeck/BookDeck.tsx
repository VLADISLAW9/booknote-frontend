'use client';

import { ArrowLeftIcon, ArrowRightIcon, ShuffleIcon } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

import type { BookResponseDto } from '@/generated/api';

import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import {
  EmptyState,
  EmptyStateDescription,
  EmptyStateTitle
} from '@/src/components/ui/empty-state';
import { ROUTES } from '@/src/utils/constants';

import { useBookDeck } from './hooks';

interface BookDeckProps {
  books: BookResponseDto[];
}

export const BookDeck = ({ books }: BookDeckProps) => {
  const { state, functions, refs } = useBookDeck(books);
  const { book, index, offset } = state;

  return (
    <div className='mt-2 grid gap-4'>
      {book ? (
        <>
          <p className='text-sm text-muted'>
            Книга {index + 1} из {books.length}
          </p>
          <div
            ref={refs.card}
            className='relative mx-5 mb-3 touch-pan-y cursor-grab select-none active:cursor-grabbing'
          >
            {index + 1 < books.length && (
              <div
                ref={refs.stackRef}
                className='absolute inset-0 translate-y-2 rotate-3 rounded-3xl border bg-primary/15'
              />
            )}
            <div
              ref={refs.faceRef}
              className={offset ? 'relative' : 'relative motion-safe:transition-transform'}
              style={{ transform: `translateX(${offset}px) rotate(${offset / 18}deg)` }}
            >
              <Card
                key={book.id}
                className='gap-2 rounded-3xl p-4 motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-95'
              >
                <Image
                  unoptimized
                  alt=''
                  className='mx-auto h-[clamp(140px,30dvh,300px)] w-full object-contain'
                  draggable={false}
                  height={300}
                  src={book.cover || '/book-cover.svg'}
                  width={200}
                />
                <div aria-atomic='true' aria-live='polite' className='break-words'>
                  <h2>{book.title}</h2>
                  <p className='text-muted'>{book.author}</p>
                </div>
              </Card>
            </div>
          </div>
          <div className='grid grid-cols-2 gap-2' inert={state.isAnimating}>
            <Button disabled={state.isAnimating} variant='outline' onClick={functions.skip}>
              <ArrowLeftIcon />
              Пропустить
            </Button>
            <Button asChild variant='default'>
              <Link href={ROUTES.BOOK(book.id)}>
                Открыть
                <ArrowRightIcon />
              </Link>
            </Button>
          </div>
        </>
      ) : (
        <EmptyState className='mt-6 rounded-3xl p-6' role='status'>
          <EmptyStateTitle>Колода закончилась</EmptyStateTitle>
          <EmptyStateDescription>Вы просмотрели все книги в колоде.</EmptyStateDescription>
        </EmptyState>
      )}
      {(!book || books.length > 1) && (
        <Button
          className='justify-self-center'
          disabled={state.isAnimating}
          variant='ghost'
          onClick={functions.shuffle}
        >
          <ShuffleIcon />
          {books.length > 1 ? 'Перемешать колоду' : 'Показать снова'}
        </Button>
      )}
    </div>
  );
};
