import { Skeleton } from '@/src/components/ui/skeleton';

import { BookCountSkeleton, BookListSkeleton } from './(components)';

const BooksLoading = () => (
  <>
    <h1>Ваша библиотека</h1>
    <BookCountSkeleton />
    <div aria-hidden='true' className='mt-6.5 grid gap-3'>
      <Skeleton className='h-13 rounded-full' />
      <Skeleton className='h-[54px] rounded-full max-[350px]:h-[100px] max-[350px]:rounded-3xl' />
    </div>
    <BookListSkeleton />
  </>
);

export default BooksLoading;
