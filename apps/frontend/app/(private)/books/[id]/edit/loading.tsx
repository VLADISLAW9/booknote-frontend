import { Skeleton } from '@/src/components/ui/skeleton';

const BookEditLoading = () => (
  <div role='status'>
    <span className='sr-only'>Загружаем данные книги…</span>
    <div aria-hidden='true' className='grid gap-5.5'>
      <Skeleton className='h-9 w-2/3 rounded-full' />
      <Skeleton className='h-[300px] w-[200px] max-w-full justify-self-center rounded-[18px]' />
      {[1, 2, 3, 4].map((item) => (
        <div key={item} className='grid gap-2'>
          <Skeleton className='h-5 w-28 rounded-full' />
          <Skeleton className='h-13 rounded-full' />
        </div>
      ))}
    </div>
  </div>
);

export default BookEditLoading;
