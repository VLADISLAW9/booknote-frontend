import { useMount } from '@siberiacancode/reactuse';
import { useState } from 'react';

import { OWNER_KEY } from '@/app/(private)/(helpers)/offlineLibrary';
import { refreshSession } from '@/src/utils/api/session';
import { COOKIE_KEYS, MOBILE_BUILD, ROUTES } from '@/src/utils/constants';

interface RestoreSessionParams {
  googleError?: string | null;
}

const hasAccessToken = () =>
  document.cookie.split(';').some((item) => item.trim().startsWith(`${COOKIE_KEYS.ACCESS_TOKEN}=`));

export const useRestoreSession = ({ googleError }: RestoreSessionParams) => {
  const [restoring, setRestoring] = useState(false);

  // The web proxy only sees the access cookie. The refresh cookie is scoped to /api/auth/refresh.
  useMount(() => {
    if (MOBILE_BUILD || googleError || !navigator.onLine || hasAccessToken()) return;
    let active = true;
    const restore = async () => {
      const owner = localStorage.getItem(OWNER_KEY);
      if (!owner) return;
      setRestoring(true);
      const { data } = await refreshSession();
      if (
        active &&
        data.success &&
        data.data.user.id === owner &&
        localStorage.getItem(OWNER_KEY) === owner &&
        hasAccessToken()
      ) {
        window.location.replace(ROUTES.BOOKS);
        return;
      }
      if (active) setRestoring(false);
    };
    void restore().catch(() => {
      if (active) setRestoring(false);
    });
    return () => {
      active = false;
    };
  });

  return restoring;
};
