'use client';

import type { ReactNode } from 'react';

import { ScrollArea, TabBar, Toolbar } from 'glisse';
import { LibraryBigIcon, PlusIcon, User2Icon } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

import { Logotype } from '@/src/components';
import { ROUTES } from '@/src/utils/constants';

const NAVIGATION_ITEMS = [
  { value: ROUTES.BOOKS, href: ROUTES.BOOKS, label: 'Библиотека', icon: <LibraryBigIcon /> },
  { value: ROUTES.BOOK_ADD, href: ROUTES.BOOK_ADD, label: 'Добавить', icon: <PlusIcon /> },
  { value: ROUTES.PROFILE, href: ROUTES.PROFILE, label: 'Профиль', icon: <User2Icon /> }
];

interface BooksLayoutProps {
  children: ReactNode;
}

const BooksLayout = ({ children }: BooksLayoutProps) => {
  const pathname = usePathname();
  const router = useRouter();
  const activeTab =
    pathname === ROUTES.BOOK_ADD || pathname === ROUTES.PROFILE ? pathname : ROUTES.BOOKS;

  return (
    <div className='app-shell'>
      <header className='app-header'>
        <Toolbar
          items={[
            <Link key='brand' className='brand' href={ROUTES.BOOKS}>
              <Logotype />
              <span>Booknote</span>
            </Link>,
            'spacer',
            [{ label: 'Профиль', icon: <User2Icon />, href: ROUTES.PROFILE }]
          ]}
          aria-label='Booknote'
        />
      </header>
      <ScrollArea bar={88} className='app-scroll' foot={100}>
        <main className='page-content'>{children}</main>
      </ScrollArea>
      <nav aria-label='Основная навигация' className='app-navigation'>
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
