import { Skeleton } from '@/src/components/ui/skeleton';

const DeckLoading = () => (
  <section className='text-center'>
    <h1>Что почитать?</h1>
    <Skeleton className='mt-4 h-64 rounded-3xl sm:h-80' />
  </section>
);

export default DeckLoading;
