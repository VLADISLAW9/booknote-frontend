'use client';

import type { ReactNode } from 'react';

import { LibraryBigIcon, Pencil, PlusIcon, User2Icon, X } from 'lucide-react';
import Link from 'next/link';
import { useParams, usePathname } from 'next/navigation';

import { Logotype } from '@/src/components';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { ScrollArea } from '@/src/components/ui/scroll-area';
import { ROUTES } from '@/src/utils/constants';

const CONTENT_WIDTH = 'mx-auto w-full max-w-[760px] px-4 min-[481px]:px-6';

const NAVIGATION_ITEMS = [
  {
    value: ROUTES.BOOKS,
    href: ROUTES.BOOKS,
    label: 'Библиотека',
    icon: <LibraryBigIcon aria-hidden='true' className='size-6' />
  },
  {
    value: ROUTES.BOOK_ADD,
    href: ROUTES.BOOK_ADD,
    label: 'Добавить книгу',
    icon: <PlusIcon aria-hidden='true' className='size-6' />
  },
  {
    value: ROUTES.PROFILE,
    href: ROUTES.PROFILE,
    label: 'Профиль',
    icon: <User2Icon aria-hidden='true' className='size-6' />
  }
];

interface BooksLayoutProps {
  children: ReactNode;
}

const BooksLayout = ({ children }: BooksLayoutProps) => {
  const pathname = usePathname();
  const params = useParams<{ id?: string }>();
  const bookId = params.id && pathname === ROUTES.BOOK(params.id) ? params.id : undefined;
  const editingBookId =
    params.id && pathname === ROUTES.BOOK_EDIT(params.id) ? params.id : undefined;
  const activeTab =
    pathname === ROUTES.BOOK_ADD || pathname === ROUTES.PROFILE ? pathname : ROUTES.BOOKS;

  return (
    <div className='relative h-dvh'>
      <header className='pointer-events-none absolute inset-x-0 top-0 z-1 py-5'>
        <div
          aria-hidden='true'
          className='absolute inset-x-0 top-0 bottom-[-0.75rem] -z-1 mask-[linear-gradient(to_bottom,black_0%,black_48%,transparent_100%)] backdrop-blur-xl'
        />
        <div className={`${CONTENT_WIDTH} flex h-12 items-center justify-between gap-3`}>
          <Link
            className='pointer-events-auto flex items-center gap-3 text-[1.2rem] font-bold'
            href={ROUTES.BOOKS}
          >
            <Logotype />
            <span>Booknote</span>
          </Link>
          {editingBookId && (
            <Button asChild className='pointer-events-auto' size='icon'>
              <Link aria-label='Закрыть редактирование' href={ROUTES.BOOK(editingBookId)}>
                <X aria-hidden='true' />
              </Link>
            </Button>
          )}
          {bookId && (
            <Button asChild className='pointer-events-auto' size='icon'>
              <Link aria-label='Редактировать книгу' href={ROUTES.BOOK_EDIT(bookId)}>
                <Pencil aria-hidden='true' />
              </Link>
            </Button>
          )}
        </div>
      </header>
      <ScrollArea className='h-full'>
        <main className={`${CONTENT_WIDTH} pt-26 pb-28`}>{children}</main>
      </ScrollArea>
      <nav
        aria-label='Основная навигация'
        className='absolute bottom-[max(20px,env(safe-area-inset-bottom))] left-1/2 flex w-[calc(100%_-_32px)] max-w-[440px] -translate-x-1/2 justify-center'
      >
        <Card className='grid w-full grid-cols-3 gap-1 p-1'>
          {NAVIGATION_ITEMS.map(({ value, href, label, icon }) => (
            <Button
              asChild
              key={value}
              className='h-10'
              size='sm'
              variant={value === activeTab ? 'default' : 'ghost'}
            >
              <Link
                aria-current={value === activeTab ? 'page' : undefined}
                aria-label={label}
                href={href}
              >
                {icon}
              </Link>
            </Button>
          ))}
        </Card>
      </nav>
    </div>
  );
};

export default BooksLayout;
