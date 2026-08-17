'use client';

import { Badge, Group, Scroller, TextInput } from '@mantine/core';
import { useDebounceCallback, useUrlSearchParams } from '@siberiacancode/reactuse';
import { SearchIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';

import type { ReadingStatus } from '@/generated/api';

const READING_STATUS_FILTERS: { label: string; value: ReadingStatus }[] = [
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
  const searchParams = useUrlSearchParams<BookSearchParams>();

  const title = searchParams.value?.title ?? '';
  const readingStatus = searchParams.value?.readingStatus;

  const onTitleUpdate = useDebounceCallback((value: string) => {
    searchParams.set({ title: value.trim() ?? undefined });
    router.refresh();
  }, 400);

  const onReadingStatusUpdate = (value: ReadingStatus) => {
    searchParams.set({ readingStatus: value });
    router.refresh();
  };

  return (
    <>
      <TextInput
        key={title}
        defaultValue={title}
        leftSection={<SearchIcon />}
        mt='lg'
        placeholder='Введите название книги...'
        size='xl'
        onChange={(event) => onTitleUpdate(event.currentTarget.value)}
      />

      <Scroller mt='lg' w='100%'>
        <Group gap='xs' wrap='nowrap'>
          {READING_STATUS_FILTERS.map((filter) => {
            const isActive = readingStatus === filter.value;

            return (
              <Badge
                fullWidth
                key={filter.label}
                aria-pressed={isActive}
                component='button'
                p='lg'
                size='xl'
                style={{ cursor: 'pointer' }}
                type='button'
                variant={isActive ? 'filled' : 'light'}
                onClick={() => onReadingStatusUpdate(filter.value)}
              >
                {filter.label}
              </Badge>
            );
          })}
        </Group>
      </Scroller>
    </>
  );
};
