'use client';

import { LogOut } from 'lucide-react';

import { SettingsAction } from '../SettingsAction/SettingsAction';
import { useLogoutButton } from './hooks';

export const LogoutButton = () => {
  const { state, functions } = useLogoutButton();

  return (
    <div>
      <SettingsAction disabled={state.isPending} icon={<LogOut />} onClick={functions.logout}>
        {state.isPending ? 'Выходим из аккаунта…' : 'Выйти из аккаунта'}
      </SettingsAction>
      {state.isError && (
        <p className='px-4 pb-3 text-sm text-danger' role='alert'>
          Не удалось выйти из аккаунта. Попробуйте ещё раз.
        </p>
      )}
    </div>
  );
};
