'use client';

import { RotateCwIcon } from 'lucide-react';

import type { BookResponseDto } from '@/generated/api';

import { LibraryLink } from '@/app/(private)/(components)/LibraryLink/LibraryLink';
import { BookCover } from '@/app/(private)/books/(components)/BookCover/BookCover';
import { Button } from '@/src/components/ui/button';
import { ROUTES } from '@/src/utils/constants';

import { CARD_ANGLES } from './constants';
import { useBookDeck } from './hooks';

interface BookDeckProps {
  books: BookResponseDto[];
}

export const BookDeck = ({ books }: BookDeckProps) => {
  const { state, functions, refs } = useBookDeck({ books });
  const { book, isSpinning } = state;

  return (
    <div className='mt-4 flex flex-col items-center gap-4'>
      <div
        ref={refs.carousel}
        className='relative h-64 w-full sm:h-80 cursor-grab touch-pan-y select-none overflow-hidden mask-[linear-gradient(to_right,transparent,black_16%,black_84%,transparent)] active:cursor-grabbing'
      >
        <div
          ref={refs.trackRef}
          aria-hidden='true'
          className='absolute top-[720px] left-1/2 size-0'
        >
          {CARD_ANGLES.map((angle) => (
            <div
              key={angle}
              className='absolute -top-[700px] -left-16 grid h-46 w-32 origin-[50%_700px] place-items-center rounded-2xl bg-linear-to-br from-brand to-primary/85 text-primary-foreground shadow-lg shadow-brand/15'
              style={{ transform: `rotate(${angle}deg)` }}
            >
              {angle === 0 && book ? (
                <BookCover
                  alt=''
                  className='size-full rounded-2xl object-cover motion-safe:animate-in motion-safe:fade-in'
                  cover={book.cover}
                  draggable={false}
                  height={184}
                  width={128}
                />
              ) : (
                <span className='text-5xl font-medium'>?</span>
              )}
            </div>
          ))}
        </div>
      </div>
      <div aria-live='polite' className='w-full max-w-sm empty:hidden'>
        {book && (
          <div className='grid justify-items-center gap-1 wrap-anywhere'>
            <h2>{book.title}</h2>
            <p className='text-muted'>{book.author}</p>
            <Button asChild className='mt-2' variant='default'>
              <LibraryLink href={ROUTES.BOOK(book.id)}>Открыть книгу</LibraryLink>
            </Button>
          </div>
        )}
      </div>
      <Button
        disabled={isSpinning}
        variant={book ? 'ghost' : 'default'}
        onClick={() => functions.spin(-1)}
      >
        <RotateCwIcon aria-hidden='true' />
        {isSpinning ? 'Карусель крутится…' : book ? 'Крутить ещё раз' : 'Крутить карусель'}
      </Button>
    </div>
  );
};
