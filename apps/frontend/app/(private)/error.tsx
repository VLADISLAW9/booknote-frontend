'use client';

import { useMount } from '@siberiacancode/reactuse';
import { useQueryClient, useQueryErrorResetBoundary } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { startTransition } from 'react';

import { Button } from '@/src/components/ui/button';

import { readLibrary } from './(helpers)/offlineLibrary';
import { libraryQuery } from './books/(helpers)';

interface PrivateErrorProps {
  reset: () => void;
}

const PrivateError = ({ reset }: PrivateErrorProps) => {
  const router = useRouter();
  const client = useQueryClient();
  const queryError = useQueryErrorResetBoundary();
  useMount(() => {
    if (navigator.onLine && client.getQueryState(libraryQuery.queryKey)?.status !== 'error') return;
    let active = true;
    void readLibrary()
      .then((stored) => {
        if (active && stored) window.location.replace('/offline');
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  });

  return (
    <div className='flex flex-col gap-5.5'>
      <p role='alert'>Не удалось загрузить данные.</p>
      <Button
        onClick={() =>
          startTransition(() => {
            queryError.reset();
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
