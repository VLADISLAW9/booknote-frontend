'use client';

import { LibraryProvider } from '@/app/(private)/(components)';
import { LibraryRoutes } from '@/app/(private)/(components)/LibraryRoutes/LibraryRoutes';
import { AuthFrame } from '@/app/auth/(components)/AuthFrame/AuthFrame';

import { MobileLogin } from '../MobileLogin/MobileLogin';
import { useMobileApp } from './hooks';

export const MobileApp = () => {
  const state = useMobileApp();
  if (state === 'auth') return <MobileLogin />;
  if (state === 'loading' || state === 'waiting')
    return (
      <AuthFrame>
        <p className='text-center' role='status'>
          {state === 'waiting' ? 'Ждём подключения к серверу…' : 'Открываем библиотеку…'}
        </p>
      </AuthFrame>
    );
  return (
    <LibraryProvider initialPending={state}>
      <LibraryRoutes />
    </LibraryProvider>
  );
};
