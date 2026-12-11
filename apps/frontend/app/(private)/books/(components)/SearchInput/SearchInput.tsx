'use client';

import { useDebounceCallback, useUnmount } from '@siberiacancode/reactuse';
import { SearchField, SegmentedControl } from 'glisse';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

import type { ReadingStatus } from '@/generated/api';

const READING_STATUS_FILTERS: { label: string; value: '' | ReadingStatus }[] = [
  { label: 'Все', value: '' },
  { label: 'Читаю', value: 'Читаю' },
  { label: 'Не прочитано', value: 'Не прочитано' },
  { label: 'Прочитаны', value: 'Прочитано' }
];

interface BookSearchParams {
  readingStatus?: ReadingStatus;
  title?: string;
}

export const SearchInput = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const title = searchParams.get('title') ?? '';
  const readingStatus = searchParams.get('readingStatus') ?? '';

  const updateSearchParams = (updates: Partial<BookSearchParams>) => {
    const params = new URLSearchParams(searchParams.toString());

    Object.entries(updates).forEach(([name, value]) => {
      if (value) params.set(name, value);
      else params.delete(name);
    });

    const query = params.toString();

    router.replace(`${pathname}${query ? `?${query}` : ''}`, { scroll: false });
  };

  const onTitleUpdate = useDebounceCallback((value: string) => {
    updateSearchParams({ title: value.trim() || undefined });
  }, 400);

  useUnmount(onTitleUpdate.cancel);

  const onReadingStatusUpdate = (value: string) => {
    const status = READING_STATUS_FILTERS.find((filter) => filter.value === value)?.value;
    updateSearchParams({ readingStatus: status || undefined });
  };

  return (
    <div className='search-controls'>
      <SearchField
        key={title}
        aria-label='Поиск по названию книги'
        className='wide-input'
        defaultValue={title}
        placeholder='Введите название книги...'
        size='lg'
        onValueChange={onTitleUpdate}
      />
      <div className='filter-scroll'>
        <div className='reading-status-picker'>
          <SegmentedControl
            aria-label='Статус чтения'
            className='reading-status-tabs'
            items={READING_STATUS_FILTERS}
            size='lg'
            value={readingStatus}
            onValueChange={onReadingStatusUpdate}
          />
        </div>
      </div>
    </div>
  );
};
