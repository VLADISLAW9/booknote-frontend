import type { ReadingStatus } from '@/generated/api';

import { getApiBooks } from '@/generated/api';

export interface BooksQuery {
  readingStatus?: ReadingStatus;
  title?: string;
}

export const loadBooks = async (query: BooksQuery) => {
  const response = await getApiBooks({ query });
  if (!response.data.success) throw new Error('Не удалось загрузить библиотеку');
  return response.data.data;
};
