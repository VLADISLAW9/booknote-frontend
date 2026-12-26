'use client';

import { Input } from '@/src/components/ui/input';
import { ToggleGroup, ToggleGroupItem } from '@/src/components/ui/toggle-group';

import type { useBookSearchInput } from './hooks';

import { READING_STATUS_FILTERS } from './constants';

type BookSearchInputProps = Pick<ReturnType<typeof useBookSearchInput>, 'functions' | 'state'>;

export const BookSearchInput = ({ state, functions }: BookSearchInputProps) => (
  <div className='mt-6.5 grid gap-3'>
    <Input
      aria-label='Поиск по названию, автору или жанру'
      className='h-13'
      placeholder='Название, автор или жанр'
      type='search'
      value={state.title}
      onChange={(event) => functions.onTitleUpdate(event.currentTarget.value)}
    />
    <ToggleGroup
      aria-label='Статус чтения'
      className='flex flex-wrap gap-1.5 min-[380px]:gap-2'
      type='single'
      value={state.status || 'all'}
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
