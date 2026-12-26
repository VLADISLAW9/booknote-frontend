import { PlusIcon, SparkleIcon } from 'lucide-react';

import { LibraryLink } from '@/app/(private)/(components)/LibraryLink/LibraryLink';
import { Button } from '@/src/components/ui/button';
import { ROUTES } from '@/src/utils/constants';

const BOOK_CLASSES =
  'absolute rounded-l-[13px] rounded-r-[4px] border-4 border-l-[15px] bg-[repeating-linear-gradient(#fff9e9_0_4px,#eddfc4_4px_5px)] shadow-[inset_0_3px_4px_#7b572628,0_3px_3px_#183b3526]';

export const EmptyLibrary = () => (
  <section className='flex min-h-[calc(100svh-15rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))] flex-col items-center justify-center py-8 text-center'>
    <div aria-hidden='true' className='relative h-34 w-[210px]'>
      <div className='absolute inset-x-2.5 -bottom-0.5 h-3.5 rounded-[50%] bg-[#16433833] blur-[6px]' />
      <SparkleIcon className='absolute top-3 left-5 size-5 fill-brand text-brand' />
      <SparkleIcon className='absolute top-7 right-3 size-3 fill-brand text-brand' />
      <div className={`${BOOK_CLASSES} bottom-0 left-5 h-8 w-41 border-[#27665b]`} />
      <div
        className={`${BOOK_CLASSES} bottom-8 left-11.5 h-6.5 w-36.5 -scale-x-100 border-[#dc9166]`}
      />
      <div
        className={`${BOOK_CLASSES} bottom-14.5 left-7 h-8 w-34.5 origin-bottom-left -rotate-6 border-[#319681]`}
      >
        <span className='absolute top-0.5 right-5.5 h-[43px] w-[17px] bg-[#edb543] [clip-path:polygon(0_0,100%_0,100%_100%,50%_78%,0_100%)]' />
      </div>
    </div>
    <h1 className='mt-7'>Здесь будут ваши книги</h1>
    <p className='mt-3 max-w-80 text-muted'>
      Добавьте книгу, которую сейчас читаете, чтобы отмечать свой прогресс.
    </p>
    <Button asChild className='mt-7' size='lg' variant='default'>
      <LibraryLink href={ROUTES.BOOK_ADD}>
        <PlusIcon aria-hidden='true' className='size-5' />
        Добавить первую книгу
      </LibraryLink>
    </Button>
  </section>
);
