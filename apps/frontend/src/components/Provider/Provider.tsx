import type { ReactNode } from 'react';

import { MOBILE_BUILD } from '@/src/utils/constants';

import { InstallProvider } from './components';

interface ProviderProps {
  children: ReactNode;
}

export const Provider = ({ children }: ProviderProps) =>
  MOBILE_BUILD ? children : <InstallProvider>{children}</InstallProvider>;
