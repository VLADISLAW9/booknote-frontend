'use client';

import type { ReactNode } from 'react';

import { ScrollArea, TabBar, Toolbar } from 'glisse';
import { LibraryBigIcon, Pencil, PlusIcon, User2Icon } from 'lucide-react';
import Link from 'next/link';
import { useParams, usePathname, useRouter } from 'next/navigation';

import { Logotype } from '@/src/components';
import { ROUTES } from '@/src/utils/constants';

const NAVIGATION_ITEMS = [
  {
    value: ROUTES.BOOKS,
    href: ROUTES.BOOKS,
    label: <span className='sr-only'>Библиотека</span>,
    icon: <LibraryBigIcon />
  },
  {
    value: ROUTES.BOOK_ADD,
    href: ROUTES.BOOK_ADD,
    label: <span className='sr-only'>Добавить</span>,
    icon: <PlusIcon />
  },
  {
    value: ROUTES.PROFILE,
    href: ROUTES.PROFILE,
    label: <span className='sr-only'>Профиль</span>,
    icon: <User2Icon />
  }
];

interface BooksLayoutProps {
  children: ReactNode;
}

const BooksLayout = ({ children }: BooksLayoutProps) => {
  const pathname = usePathname();
  const params = useParams<{ id?: string }>();
  const bookId = params.id && pathname === ROUTES.BOOK(params.id) ? params.id : undefined;
  const isBookEdit = params.id && pathname === ROUTES.BOOK_EDIT(params.id);
  const router = useRouter();
  const activeTab =
    pathname === ROUTES.BOOK_ADD || pathname === ROUTES.PROFILE ? pathname : ROUTES.BOOKS;

  return (
    <div className='relative h-dvh'>
      <header className='absolute inset-x-0 top-0 z-1 px-[max(20px,calc((100%-720px)/2))] py-5'>
        <Toolbar
          items={[
            <Link
              key='brand'
              className='flex items-center gap-3 text-[1.2rem] font-bold'
              href={ROUTES.BOOKS}
            >
              <Logotype />
              <span>Booknote</span>
            </Link>,
            ...(bookId
              ? [
                  'spacer' as const,
                  [
                    {
                      label: 'Редактировать книгу',
                      icon: <Pencil />,
                      href: ROUTES.BOOK_EDIT(bookId)
                    }
                  ]
                ]
              : [])
          ]}
          aria-label='Booknote'
        />
      </header>
      <ScrollArea bar={88} className='h-full' foot={100}>
        <main
          className={`mx-auto w-full max-w-[760px] px-4 pb-6 min-[481px]:px-6 ${isBookEdit ? 'pt-0' : 'pt-4'}`}
        >
          {children}
        </main>
      </ScrollArea>
      <nav
        aria-label='Основная навигация'
        className='absolute bottom-[max(20px,env(safe-area-inset-bottom))] left-1/2 flex w-[calc(100%_-_32px)] max-w-[440px] -translate-x-1/2 justify-center'
      >
        <TabBar
          items={NAVIGATION_ITEMS}
          link={Link}
          value={activeTab}
          onValueChange={(value) => router.push(value)}
        />
      </nav>
    </div>
  );
};

export default BooksLayout;
