import type { ReactNode } from 'react';

import { QueryProvider } from './components';

interface ProviderProps {
  children: ReactNode;
}

export const Provider = ({ children }: ProviderProps) => <QueryProvider>{children}</QueryProvider>;
