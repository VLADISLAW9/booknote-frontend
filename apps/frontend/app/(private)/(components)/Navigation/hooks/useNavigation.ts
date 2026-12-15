import { usePathname } from 'next/navigation';

import { ROUTES } from '@/src/utils/constants';

export const useNavigation = () => {
  const pathname = usePathname();
  const activeTab =
    pathname === ROUTES.BOOK_ADD || pathname === ROUTES.DECK || pathname === ROUTES.PROFILE
      ? pathname
      : ROUTES.BOOKS;

  return { state: { activeTab } };
};
