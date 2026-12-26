'use client';

import { ResponseError } from '@siberiacancode/fetches';
import { useEffect } from 'react';

import { useOffline } from '@/app/(private)/(hooks)';
import { getApiAuthMe, useGetApiAuthMeQuery } from '@/generated/api';
import { withSession } from '@/src/utils/api/session';
import { ROUTES } from '@/src/utils/constants';

import { ProfileContent } from '../ProfileContent/ProfileContent';

export const LocalProfile = () => {
  const { data: library, online } = useOffline();
  const { data, error } = useGetApiAuthMeQuery({
    params: {
      enabled: online,
      queryFn: () => withSession(() => getApiAuthMe()),
      refetchInterval: (query) => (query.state.error ? 15_000 : false),
      refetchOnReconnect: 'always',
      refetchOnWindowFocus: 'always',
      staleTime: 5 * 60_000
    }
  });
  useEffect(() => {
    if (online && error instanceof ResponseError && error.response.status === 401)
      window.location.replace(ROUTES.AUTH);
  }, [online, error]);
  const user = data?.data.success ? data.data.data : undefined;
  return <ProfileContent user={online && user?.id === library?.userId ? user : undefined} />;
};
