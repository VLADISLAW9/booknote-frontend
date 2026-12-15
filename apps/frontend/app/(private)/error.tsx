'use client';

import { useRouter } from 'next/navigation';
import { startTransition } from 'react';

import { Button } from '@/src/components/ui/button';

interface PrivateErrorProps {
  reset: () => void;
}

const PrivateError = ({ reset }: PrivateErrorProps) => {
  const router = useRouter();

  return (
    <div className='flex flex-col gap-5.5'>
      <p role='alert'>Не удалось загрузить данные.</p>
      <Button
        onClick={() =>
          startTransition(() => {
            router.refresh();
            reset();
          })
        }
      >
        Повторить
      </Button>
    </div>
  );
};

export default PrivateError;
