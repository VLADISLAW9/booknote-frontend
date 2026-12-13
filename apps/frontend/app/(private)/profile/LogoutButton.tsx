'use client';

import { LogOut } from 'lucide-react';

import { usePostApiAuthLogoutMutation } from '@/generated/api';
import { ROUTES } from '@/src/utils/constants';

import { SettingsAction } from './SettingsAction';

export const LogoutButton = () => {
  const logout = usePostApiAuthLogoutMutation({
    params: {
      onSuccess: () => window.location.replace(ROUTES.AUTH)
    }
  });

  return (
    <div>
      <SettingsAction disabled={logout.isPending} icon={<LogOut />} onClick={() => logout.mutate()}>
        {logout.isPending ? 'Выходим из аккаунта…' : 'Выйти из аккаунта'}
      </SettingsAction>
      {logout.isError && (
        <p className='px-4 pb-3 text-sm text-danger' role='alert'>
          Не удалось выйти из аккаунта. Попробуйте ещё раз.
        </p>
      )}
    </div>
  );
};
