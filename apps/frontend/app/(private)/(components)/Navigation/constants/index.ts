import { LibraryBigIcon, PlusIcon, User2Icon } from 'lucide-react';

import { ROUTES } from '@/src/utils/constants';

export const NAVIGATION_ITEMS = [
  {
    href: ROUTES.BOOKS,
    label: 'Библиотека',
    Icon: LibraryBigIcon
  },
  {
    href: ROUTES.BOOK_ADD,
    label: 'Добавить книгу',
    Icon: PlusIcon
  },
  {
    href: ROUTES.PROFILE,
    label: 'Профиль',
    Icon: User2Icon
  }
];
