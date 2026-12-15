'use client';

import { Pencil, X } from 'lucide-react';
import Link from 'next/link';

import { Logotype } from '@/src/components';
import { Button } from '@/src/components/ui/button';
import { ROUTES } from '@/src/utils/constants';

import { useHeader } from './hooks';

export const Header = () => {
  const { state } = useHeader();
  return (
    <header className='pointer-events-none absolute inset-x-0 top-0 z-1 pt-[calc(1.25rem+env(safe-area-inset-top))] pb-5'>
      <div
        aria-hidden='true'
        className='absolute inset-x-0 top-0 bottom-[-0.75rem] -z-1 mask-[linear-gradient(to_bottom,black_0%,black_48%,transparent_100%)] backdrop-blur-xl'
      />
      <div className='mx-auto w-full max-w-[760px] px-4 min-[481px]:px-6 flex h-12 items-center justify-between gap-3'>
        <Link
          className='pointer-events-auto flex items-center gap-3 text-[1.2rem] font-bold'
          href={ROUTES.BOOKS}
        >
          <Logotype />
          <span>Booknote</span>
        </Link>
        {state.editingBookId && (
          <Button asChild className='pointer-events-auto' size='icon'>
            <Link aria-label='Закрыть редактирование' href={ROUTES.BOOK(state.editingBookId)}>
              <X aria-hidden='true' />
            </Link>
          </Button>
        )}
        {state.bookId && (
          <Button asChild className='pointer-events-auto' size='icon'>
            <Link aria-label='Редактировать книгу' href={ROUTES.BOOK_EDIT(state.bookId)}>
              <Pencil aria-hidden='true' />
            </Link>
          </Button>
        )}
      </div>
    </header>
  );
};
