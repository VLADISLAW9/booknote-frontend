import type { ReactNode } from 'react';

import { QueryProvider } from '@/src/components/Provider';

import { AuthFrame } from './(components)/AuthFrame/AuthFrame';

interface AuthLayoutProps {
  children: ReactNode;
}

export const metadata = { title: 'Booknote | Auth' };

const AuthLayout = ({ children }: AuthLayoutProps) => (
  <QueryProvider>
    <AuthFrame>{children}</AuthFrame>
  </QueryProvider>
);

export default AuthLayout;
