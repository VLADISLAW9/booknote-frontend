import { Card } from '@/src/components/ui/card';
import { Skeleton } from '@/src/components/ui/skeleton';

export const BookCountSkeleton = () => (
  <Skeleton aria-hidden='true' className='mt-2.5 h-6 w-72 max-w-full rounded-full' />
);

export const BookListSkeleton = () => (
  <div className='mt-7 grid grid-cols-2 gap-3 min-[481px]:gap-5' role='status'>
    <span className='sr-only'>Загружаем книги…</span>
    {[1, 2, 3, 4].map((item) => (
      <Card key={item} aria-hidden='true' className='gap-2.5 rounded-3xl p-3'>
        <Skeleton className='h-[190px] rounded-2xl min-[481px]:h-60' />
        <Skeleton className='h-5 w-3/4 rounded-full' />
        <Skeleton className='h-5 w-1/2 rounded-full' />
        <Skeleton className='h-2 w-full rounded-full' />
      </Card>
    ))}
  </div>
);
