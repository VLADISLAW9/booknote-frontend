import { Card } from '@/src/components/ui/card';
import { Skeleton } from '@/src/components/ui/skeleton';

const BookLoading = () => (
  <div role='status'>
    <span className='sr-only'>Загружаем книгу…</span>
    <div aria-hidden='true' className='grid justify-items-center gap-3 pb-6'>
      <Skeleton className='h-[300px] w-[200px] max-w-full rounded-[18px]' />
      <Skeleton className='h-9 w-2/3 rounded-full' />
      <Skeleton className='mt-2.5 h-6 w-1/3 rounded-full' />
    </div>
    <Card aria-hidden='true' className='grid gap-4 rounded-3xl p-4.5 min-[481px]:p-6'>
      <Skeleton className='h-7 w-48 max-w-full rounded-full' />
      <div className='flex justify-between gap-2.5'>
        <Skeleton className='h-6 w-1/3 rounded-full' />
        <Skeleton className='h-6 w-1/4 rounded-full' />
      </div>
      <Skeleton className='h-2 w-full rounded-full' />
      <Skeleton className='h-11 w-28 rounded-full' />
    </Card>
  </div>
);

export default BookLoading;
