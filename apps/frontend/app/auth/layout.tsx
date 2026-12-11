import type { ReactNode } from 'react';

import { Logotype } from '@/src/components';

interface AuthLayoutProps {
  children: ReactNode;
}

export const metadata = { title: 'Booknote | Auth' };

const AuthLayout = ({ children }: AuthLayoutProps) => (
  <main className='auth-layout'>
    <div className='auth-brand'>
      <Logotype />
      <h1>Booknote</h1>
    </div>
    {children}
  </main>
);

export default AuthLayout;
