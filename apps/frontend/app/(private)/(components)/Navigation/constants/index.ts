import { LibraryBigIcon, PlusIcon, User2Icon } from 'lucide-react';

import { ROUTES } from '@/src/utils/constants';

import { MysteryBookIcon } from '../MysteryBookIcon';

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
    href: ROUTES.DECK,
    label: 'Что почитать?',
    Icon: MysteryBookIcon
  },
  {
    href: ROUTES.PROFILE,
    label: 'Профиль',
    Icon: User2Icon
  }
];
