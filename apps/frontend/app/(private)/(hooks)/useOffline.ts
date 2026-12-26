import { createContext, use } from 'react';

import type { useLibrarySync } from '../(components)/LibraryProvider/hooks/useLibrarySync';

export const OfflineContext = createContext<ReturnType<typeof useLibrarySync> | null>(null);

export const useOffline = () => {
  const value = use(OfflineContext);
  if (!value) throw new Error('LibraryProvider is missing');
  return value;
};
