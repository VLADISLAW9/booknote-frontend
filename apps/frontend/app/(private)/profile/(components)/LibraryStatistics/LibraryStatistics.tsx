'use client';

import { useQuery } from '@tanstack/react-query';

import { AnimatedNumber } from '@/src/components/AnimatedNumber/AnimatedNumber';
import { Card } from '@/src/components/ui/card';
import { Skeleton } from '@/src/components/ui/skeleton';

import { projectBooks } from '../../../(helpers)/offlineLibrary';
import { useOffline } from '../../../(hooks)/useOffline';
import { libraryQuery } from '../../../books/(helpers)';

export const LibraryStatistics = () => {
  const { data, isPending } = useQuery(libraryQuery);
  const { pending } = useOffline();
  const books = data && projectBooks(data, pending);
  if (isPending) return <Skeleton className='h-48 rounded-3xl' />;
  const statistics = books && [
    { label: 'Всего книг', count: books.length },
    {
      label: 'Прочитано',
      count: books.filter((book) => book.readingStatus === 'Прочитано').length
    },
    { label: 'Читаю', count: books.filter((book) => book.readingStatus === 'Читаю').length },
    {
      label: 'В планах',
      count: books.filter((book) => book.readingStatus === 'Не прочитано').length
    }
  ];

  return (
    <Card className='grid gap-4 rounded-3xl p-4.5 sm:p-6'>
      <h2>Статистика библиотеки</h2>
      {statistics ? (
        <dl className='grid grid-cols-2 gap-4 min-[481px]:grid-cols-4'>
          {statistics.map((statistic) => (
            <div key={statistic.label} className='grid gap-1 border-t border-current/15 pt-3'>
              <dt className='text-sm text-muted'>{statistic.label}</dt>
              <dd className='text-2xl font-semibold tabular-nums'>
                <AnimatedNumber value={statistic.count} />
              </dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className='text-sm text-muted' role='status'>
          Не удалось загрузить статистику библиотеки.
        </p>
      )}
    </Card>
  );
};
