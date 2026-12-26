'use client';

import { ArrowLeftIcon, X } from 'lucide-react';

import { LibraryLink } from '@/app/(private)/(components)/LibraryLink/LibraryLink';
import { useLibraryNavigation } from '@/app/(private)/(hooks)/useLibraryNavigation';
import { Logotype } from '@/src/components';
import { Button } from '@/src/components/ui/button';
import { ROUTES } from '@/src/utils/constants';

import { BookActions } from '../BookActions/BookActions';
import { useHeader } from './hooks';

export const Header = () => {
  const { state } = useHeader();
  const { href } = useLibraryNavigation();
  return (
    <header className='pointer-events-none absolute inset-x-0 top-0 z-1 pt-[calc(1.25rem+env(safe-area-inset-top))] pb-5'>
      <div
        aria-hidden='true'
        className='absolute inset-x-0 top-0 bottom-[-0.75rem] -z-1 mask-[linear-gradient(to_bottom,black_0%,black_48%,transparent_100%)] backdrop-blur-xl'
      />
      <div className='mx-auto w-full max-w-[760px] px-4 min-[481px]:px-6 flex h-12 items-center justify-between gap-3'>
        {state.bookId ? (
          <Button asChild className='pointer-events-auto' size='icon'>
            <LibraryLink replace aria-label='Вернуться в библиотеку' href={href} scroll={false}>
              <ArrowLeftIcon aria-hidden='true' />
            </LibraryLink>
          </Button>
        ) : (
          <LibraryLink
            className='pointer-events-auto flex items-center gap-3 text-[1.2rem] font-bold'
            href={href}
            scroll={false}
          >
            <Logotype />
            <span>Booknote</span>
          </LibraryLink>
        )}
        <div className='pointer-events-auto empty:hidden' id='header-actions' />
        {state.editingBookId && (
          <Button asChild className='pointer-events-auto' size='icon'>
            <LibraryLink
              aria-label='Закрыть редактирование'
              href={ROUTES.BOOK(state.editingBookId)}
            >
              <X aria-hidden='true' />
            </LibraryLink>
          </Button>
        )}
        {state.bookId && <BookActions key={state.bookId} bookId={state.bookId} />}
      </div>
    </header>
  );
};
