'use client';

import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';

import { READING_STATUSES } from '../../(constants)';
import { useBookSearchInput } from './hooks/useBookSearchInput';

const READING_STATUS_FILTERS = [
  { label: 'Все', value: '' },
  ...READING_STATUSES.map((value) => ({ label: value, value }))
];

export const BookSearchInput = () => {
  const { state, functions } = useBookSearchInput();
  const activeStatus = READING_STATUSES.find((status) => status === state.status) ?? '';

  return (
    <div className='mt-6.5 grid gap-4.5'>
      <Input
        aria-label='Поиск по названию книги'
        className='h-13'
        placeholder='Введите название книги...'
        type='search'
        value={state.title}
        onChange={(event) => functions.onTitleUpdate(event.currentTarget.value)}
      />
      <div
        aria-label='Статус чтения'
        className='grid grid-cols-2 gap-2 min-[481px]:grid-cols-4'
        role='group'
      >
        {READING_STATUS_FILTERS.map((filter) => (
          <Button
            key={filter.value}
            aria-pressed={activeStatus === filter.value}
            className='w-full px-3 text-base'
            type='button'
            variant={activeStatus === filter.value ? 'default' : 'liquid'}
            onClick={() => functions.onReadingStatusUpdate(filter.value)}
          >
            {filter.label}
          </Button>
        ))}
      </div>
    </div>
  );
};
