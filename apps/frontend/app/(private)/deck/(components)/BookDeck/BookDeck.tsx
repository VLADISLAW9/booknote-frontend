'use client';

import { ChevronRightIcon, MoveHorizontalIcon, SparklesIcon, X } from 'lucide-react';

import type { BookResponseDto } from '@/generated/api';

import { LibraryLink } from '@/app/(private)/(components)/LibraryLink/LibraryLink';
import { BookCover } from '@/app/(private)/books/(components)/BookCover/BookCover';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { cn } from '@/src/lib/utils';
import { ROUTES } from '@/src/utils/constants';

import { CARD_ANGLES, CARD_HEIGHT, CARD_RADIUS } from './constants';
import { useBookDeck } from './hooks';

interface BookDeckProps {
  books: BookResponseDto[];
}

export const BookDeck = ({ books }: BookDeckProps) => {
  const { state, functions, refs } = useBookDeck({ books });
  const { scale, book, selected, isMoving, canChoose, offset } = state;

  return (
    <div
      ref={refs.deck}
      className='contents sm:flex sm:flex-col sm:items-center'
      data-deck-focused={!!book}
    >
      <button
        aria-label='Вернуться к колоде'
        className='fixed inset-0 z-10 bg-slate-950/32 disabled:pointer-events-none disabled:opacity-0 motion-safe:transition-opacity motion-safe:duration-500'
        disabled={!book}
        tabIndex={-1}
        type='button'
        onClick={functions.dismiss}
      />
      {book && (
        <div className='pointer-events-none fixed inset-x-0 top-[calc(1.375rem+env(safe-area-inset-top))] z-30 mx-auto flex max-w-[760px] justify-end px-4 min-[481px]:px-6'>
          <Button
            aria-label='Закрыть выбранную книгу'
            className='pointer-events-auto'
            size='icon'
            type='button'
            onClick={functions.dismiss}
          >
            <X aria-hidden='true' className='size-5' />
          </Button>
        </div>
      )}
      <div
        ref={refs.carousel}
        className={cn(
          book && 'z-20',
          'relative -mt-6 w-full cursor-grab touch-pan-y select-none overflow-clip mask-[linear-gradient(to_right,transparent,black_16%,black_84%,transparent)] active:cursor-grabbing'
        )}
        style={{ height: state.height }}
      >
        <div className='absolute inset-0 mask-[linear-gradient(to_bottom,transparent,black_42px,black_82%,transparent)]'>
          <div className='absolute top-[84px] left-1/2 origin-top' style={{ scale }}>
            <div ref={refs.trackRef} className='absolute size-0' style={{ top: CARD_RADIUS }}>
              {CARD_ANGLES.map((angle, index) => {
                const chosen = selected === index;
                const visible = Math.abs(angle + offset) <= state.visibleAngle;
                const active = canChoose && visible;
                return (
                  <button
                    key={angle}
                    className={cn(
                      'absolute -left-16 w-32 rounded-[11px] perspective-[850px] enabled:cursor-pointer disabled:pointer-events-none',
                      chosen &&
                        'z-10 motion-safe:transition-transform motion-safe:duration-700 motion-safe:ease-out'
                    )}
                    style={{
                      top: -CARD_RADIUS,
                      height: CARD_HEIGHT,
                      transformOrigin: `50% ${CARD_RADIUS}px`,
                      transform: chosen
                        ? `rotate(${angle}deg) translateY(-10px)`
                        : `rotate(${angle}deg)`
                    }}
                    aria-hidden={!active}
                    aria-label={`Выбрать карту ${index + 1}`}
                    disabled={!active}
                    type='button'
                    onClick={(event) => functions.select(index, event.detail)}
                  >
                    <span
                      className={cn(
                        'absolute inset-0 rounded-[inherit] transform-3d',
                        chosen &&
                          'rotate-y-180 scale-120 motion-safe:transition-transform motion-safe:duration-700 motion-safe:ease-in-out',
                        active &&
                          'motion-safe:transition-transform motion-safe:hover:-translate-y-2'
                      )}
                    >
                      <span
                        className={cn(
                          "absolute inset-0 overflow-hidden rounded-[inherit] bg-[#102137] bg-[url('/tarot-back.svg')] bg-cover backface-hidden shadow-[0_0_0_1px_#c7ab73,0_2px_0_#ecdfba,0_3px_0_#807459,1px_4px_3px_#0b141a99,3px_8px_8px_-1px_#0e1b22a6,7px_16px_18px_-4px_#0b1c2680,12px_24px_32px_-10px_#0b1c2659] after:absolute after:inset-0 after:bg-linear-to-br after:from-white/12 after:via-transparent after:to-black/15 motion-safe:transition-[filter] motion-safe:duration-500",
                          book && !chosen && 'blur-[2.5px] brightness-[.68]'
                        )}
                      />
                      {chosen && book && (
                        <span className='absolute inset-0 rotate-y-180 rounded-[inherit] bg-[#e6cd98] p-0.5 backface-hidden shadow-[0_2px_0_#efe0b8,0_3px_0_#88775b,2px_6px_5px_-1px_#0b171f99,5px_13px_14px_-3px_#09192399,10px_24px_32px_-7px_#09192380]'>
                          <BookCover
                            alt=''
                            className='size-full rounded-[9px] object-cover'
                            cover={book.cover}
                            draggable={false}
                            height={CARD_HEIGHT}
                            width={128}
                          />
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
      <div aria-live='polite' className='w-full max-w-sm max-sm:self-center'>
        {book ? (
          <LibraryLink
            className='relative z-20 mx-auto -mt-7 block w-fit max-w-[min(100%,20rem)] overflow-hidden rounded-2xl text-left sm:-mt-14 motion-safe:transition-transform motion-safe:active:scale-[.98] motion-safe:animate-in motion-safe:fade-in motion-safe:duration-500 motion-safe:delay-300 motion-safe:fill-mode-backwards'
            href={ROUTES.BOOK(book.id)}
          >
            <Card className='flex-row items-center gap-2.5 rounded-2xl px-3.5 py-2'>
              <div className='grid min-w-0 gap-0.5 wrap-anywhere'>
                <h2 className='text-sm leading-5 font-semibold text-balance'>{book.title}</h2>
                <p className='text-xs leading-4 text-muted-foreground'>{book.author}</p>
              </div>
              <ChevronRightIcon
                aria-hidden='true'
                className='size-4 shrink-0 text-muted-foreground'
              />
            </Card>
          </LibraryLink>
        ) : (
          !isMoving && (
            <p className='inline-flex items-center gap-2 text-sm text-muted-foreground'>
              {canChoose ? (
                <SparklesIcon aria-hidden='true' className='size-4' />
              ) : (
                <MoveHorizontalIcon aria-hidden='true' className='size-5' />
              )}
              {canChoose ? 'Выбери карту' : 'Смахни, чтобы перемешать карты'}
            </p>
          )
        )}
      </div>
    </div>
  );
};
