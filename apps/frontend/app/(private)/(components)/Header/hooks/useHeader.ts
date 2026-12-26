import { usePathname } from 'next/navigation';

import { ROUTES } from '@/src/utils/constants';

export const useHeader = () => {
  const pathname = usePathname();
  const id = pathname.split('/')[2];

  const bookId =
    id && pathname !== ROUTES.BOOK_ADD && pathname === ROUTES.BOOK(id) ? id : undefined;

  const editingBookId = id && pathname === ROUTES.BOOK_EDIT(id) ? id : undefined;

  return { state: { bookId, editingBookId } };
};
