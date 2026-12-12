'use client';

import { SearchField, SegmentedControl } from 'glisse';

import { READING_STATUSES } from '../../(constants)';
import { useBookSearchInput } from './hooks/useBookSearchInput';

const READING_STATUS_FILTERS = [
  { label: 'Все', value: '' },
  ...READING_STATUSES.map((value) => ({ label: value, value }))
];

export const BookSearchInput = () => {
  const { state, functions } = useBookSearchInput();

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
      <div className='-m-1 overflow-x-auto p-1'>
        <div className='@container min-w-[480px]'>
          <SegmentedControl
            value={READING_STATUSES.find((status) => status === state.status) ?? ''}
            aria-label='Статус чтения'
            className='w-full [--lg-tab-width:25cqw]!'
            items={READING_STATUS_FILTERS}
            size='lg'
            onValueChange={functions.onReadingStatusUpdate}
          />
        </div>
      </div>
    </div>
  );
};
