'use client';

import { Input } from '@/src/components/ui/input';
import { ToggleGroup, ToggleGroupItem } from '@/src/components/ui/toggle-group';

import { READING_STATUS_FILTERS } from './constants';
import { useBookSearchInput } from './hooks';

export const BookSearchInput = () => {
  const { state, functions } = useBookSearchInput();
  const activeStatus =
    READING_STATUS_FILTERS.find((filter) => filter.value === state.status)?.value ?? '';

  return (
    <div className='mt-6.5 grid gap-3'>
      <Input
        aria-label='Поиск по названию книги'
        className='h-13'
        placeholder='Введите название книги...'
        type='search'
        value={state.title}
        onChange={(event) => functions.onTitleUpdate(event.currentTarget.value)}
      />
      <ToggleGroup
        aria-label='Статус чтения'
        className='flex flex-wrap gap-1.5 min-[380px]:gap-2'
        type='single'
        value={activeStatus || 'all'}
        variant='default'
        onValueChange={(value) => {
          if (value) functions.onReadingStatusUpdate(value === 'all' ? '' : value);
        }}
      >
        {READING_STATUS_FILTERS.map((filter) => (
          <ToggleGroupItem
            key={filter.value}
            className='flex-auto whitespace-nowrap px-2 text-xs min-[350px]:text-[13px] min-[390px]:text-sm'
            value={filter.value || 'all'}
          >
            {filter.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  );
};
