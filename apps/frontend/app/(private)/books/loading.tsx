import { Skeleton } from '@/src/components/ui/skeleton';

import { BookCountSkeleton, BookListSkeleton } from './(components)/LibrarySkeleton';

const BooksLoading = () => (
  <>
    <h1>Ваша библиотека</h1>
    <BookCountSkeleton />
    <div aria-hidden='true' className='mt-6.5 grid gap-4.5'>
      <Skeleton className='h-13 rounded-full' />
      <div className='grid grid-cols-2 gap-2 min-[481px]:grid-cols-4'>
        {[1, 2, 3, 4].map((item) => (
          <Skeleton key={item} className='h-11 rounded-full' />
        ))}
      </div>
    </div>
    <BookListSkeleton />
  </>
);

export default BooksLoading;
