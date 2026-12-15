import type { ReactNode } from 'react';

import { InstallProvider, QueryProvider } from './components';

interface ProviderProps {
  children: ReactNode;
}

export const Provider = ({ children }: ProviderProps) => (
  <QueryProvider>
    <InstallProvider>{children}</InstallProvider>
  </QueryProvider>
);
