'use client';

import { Button, SearchField } from 'glisse';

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
      <SearchField
        aria-label='Поиск по названию книги'
        className='max-w-none!'
        placeholder='Введите название книги...'
        size='lg'
        value={state.title}
        onValueChange={functions.onTitleUpdate}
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
            className='w-full'
            size='lg'
            type='button'
            variant={activeStatus === filter.value ? 'filled' : 'glass'}
            onClick={() => functions.onReadingStatusUpdate(filter.value)}
          >
            {filter.label}
          </Button>
        ))}
      </div>
    </div>
  );
};
