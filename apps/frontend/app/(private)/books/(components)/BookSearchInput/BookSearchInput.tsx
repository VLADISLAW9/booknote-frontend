'use client';

import { Search } from 'lucide-react';

import { Input } from '@/src/components/ui/input';
import { ToggleGroup, ToggleGroupItem } from '@/src/components/ui/toggle-group';

import type { useBookSearchInput } from './hooks';

import { READING_STATUS_FILTERS } from './constants';
import { useFilterIndicator } from './hooks';

type BookSearchInputProps = Pick<ReturnType<typeof useBookSearchInput>, 'functions' | 'state'>;

export const BookSearchInput = ({ state, functions }: BookSearchInputProps) => {
  const indicator = useFilterIndicator({ status: state.status });
  return (
    <div className='mt-6.5 grid gap-3'>
      <div className='relative'>
        <Search
          aria-hidden='true'
          className='pointer-events-none absolute top-1/2 left-4 z-1 size-5 -translate-y-1/2 text-muted'
        />
        <Input
          aria-label='Поиск по названию, автору или жанру'
          className='h-13 pl-12'
          placeholder='Название, автор или жанр'
          type='search'
          value={state.title}
          onChange={(event) => functions.onTitleUpdate(event.currentTarget.value)}
        />
      </div>
      <ToggleGroup
        aria-label='Статус чтения'
        className='isolate flex flex-wrap gap-0.5 p-1 max-[350px]:grid max-[350px]:grid-cols-2 max-[350px]:rounded-3xl'
        type='single'
        value={state.status || 'all'}
        variant='liquid'
        onValueChange={(value) => {
          if (value) functions.onReadingStatusUpdate(value === 'all' ? '' : value);
        }}
      >
        {READING_STATUS_FILTERS.map((filter) => (
          <ToggleGroupItem
            key={filter.value}
            className='relative flex-auto whitespace-nowrap px-1 text-[13px] min-[390px]:text-sm data-[state=off]:bg-transparent data-[state=off]:hover:bg-white/40 data-[state=on]:bg-transparent data-[state=on]:text-primary'
            value={filter.value || 'all'}
          >
            <span
              ref={state.status === filter.value ? indicator : undefined}
              aria-hidden='true'
              className='absolute inset-0 -z-1 origin-left rounded-full bg-white/90 shadow-[0_1px_4px_#183b3526] data-[active=false]:invisible'
              data-active={state.status === filter.value}
            />
            {filter.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  );
};
