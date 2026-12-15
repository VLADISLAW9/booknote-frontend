import type { ReactNode } from 'react';

import { Logotype } from '@/src/components';

interface AuthLayoutProps {
  children: ReactNode;
}

export const metadata = { title: 'Booknote | Auth' };

const AuthLayout = ({ children }: AuthLayoutProps) => (
  <main className='relative mx-auto min-h-dvh w-full max-w-[480px] px-6 pt-[calc(3rem+env(safe-area-inset-top))] pb-[calc(3rem+env(safe-area-inset-bottom))]'>
    <div className='mb-9 grid justify-items-center gap-4.5 [&>span]:size-16 [&>span]:rounded-[20px] [&_svg]:size-10'>
      <Logotype />
      <h1>Booknote</h1>
    </div>
    {children}
  </main>
);

export default AuthLayout;
