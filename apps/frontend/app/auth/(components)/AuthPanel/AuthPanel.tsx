'use client';

import Image from 'next/image';

import { Button } from '@/src/components/ui/button';

import { AuthTabs } from '../AuthTabs/AuthTabs';
import { useRestoreSession } from './hooks';

interface AuthPanelProps {
  googleError?: string | null;
  googleUrl?: string;
  submitting?: boolean;
  onGoogleLogin?: () => void;
}

export const AuthPanel = ({
  googleError,
  googleUrl,
  submitting,
  onGoogleLogin
}: AuthPanelProps) => {
  const restoring = useRestoreSession({ googleError });
  if (restoring)
    return (
      <p className='text-center' role='status'>
        Открываем библиотеку…
      </p>
    );

  const label = (
    <>
      <Image alt='' height={20} src='/google-g.svg' width={20} />
      Войти через Google
    </>
  );
  return (
    <div className='grid gap-6'>
      <AuthTabs />
      <Button
        asChild={!!googleUrl}
        className='gap-2.5 border border-[#747775] bg-white text-[#1f1f1f] hover:bg-[#f2f2f2] focus-visible:ring-[#4285f4]'
        disabled={submitting}
        size='lg'
        variant='default'
        onClick={onGoogleLogin}
      >
        {googleUrl ? <a href={googleUrl}>{label}</a> : label}
      </Button>
      {googleError && (
        <p className='text-center text-sm text-destructive' role='alert'>
          {googleError}
        </p>
      )}
    </div>
  );
};
