import { Suspense } from 'react';

import { QueryProvider } from '@/src/components/Provider';

import { MobileApp } from './(components)';

const MobilePage = () => (
  <QueryProvider>
    <Suspense fallback={null}>
      <MobileApp />
    </Suspense>
  </QueryProvider>
);

export default MobilePage;
