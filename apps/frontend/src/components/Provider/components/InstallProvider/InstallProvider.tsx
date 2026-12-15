'use client';

import type { ReactNode } from 'react';

import { createContext } from 'react';

import { useInstallProvider } from './hooks';

export const InstallContext = createContext<ReturnType<typeof useInstallProvider> | null>(null);

export const InstallProvider = ({ children }: { children: ReactNode }) => {
  const installation = useInstallProvider();
  return <InstallContext value={installation}>{children}</InstallContext>;
};
