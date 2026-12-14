import { Card } from '@/src/components/ui/card';
import { Skeleton } from '@/src/components/ui/skeleton';

const ProfileLoading = () => (
  <div role='status'>
    <span className='sr-only'>Загружаем профиль…</span>
    <div aria-hidden='true' className='grid gap-6'>
      <div className='grid justify-items-center gap-3'>
        <Skeleton className='size-[136px] rounded-full' />
        <Skeleton className='h-9 w-48 max-w-full rounded-full' />
        <Skeleton className='h-13 w-56 max-w-full rounded-full' />
      </div>
      <Card className='grid gap-4 rounded-3xl p-4.5 sm:p-6'>
        <Skeleton className='h-7 w-52 max-w-full rounded-full' />
        <div className='grid grid-cols-2 gap-4 min-[481px]:grid-cols-4'>
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className='grid gap-1 border-t border-current/15 pt-3'>
              <Skeleton className='h-5 w-20 max-w-full rounded-full' />
              <Skeleton className='h-8 w-10 rounded-full' />
            </div>
          ))}
        </div>
      </Card>
      <div className='grid gap-4 min-[481px]:grid-cols-2'>
        <Skeleton className='h-28 rounded-3xl' />
        <Skeleton className='h-28 rounded-3xl' />
      </div>
    </div>
  </div>
);

export default ProfileLoading;
