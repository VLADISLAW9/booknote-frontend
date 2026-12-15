import { useParams, usePathname } from 'next/navigation';

import { ROUTES } from '@/src/utils/constants';

export const useHeader = () => {
  const pathname = usePathname();
  const params = useParams<{ id?: string }>();

  const bookId = params.id && pathname === ROUTES.BOOK(params.id) ? params.id : undefined;

  const editingBookId =
    params.id && pathname === ROUTES.BOOK_EDIT(params.id) ? params.id : undefined;

  return { state: { bookId, editingBookId } };
};
