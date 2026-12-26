'use client';

import { LogOut } from 'lucide-react';

import { SettingsAction } from '../SettingsAction/SettingsAction';
import { DiscardChanges } from './DiscardChanges';
import { useLogoutButton } from './hooks';

export const LogoutButton = () => {
  const { state, functions } = useLogoutButton();
  const action = (
    <SettingsAction
      destructive={state.hasPending}
      disabled={state.isPending}
      icon={<LogOut />}
      onClick={state.hasPending ? undefined : functions.logout}
    >
      {state.isPending ? 'Выходим из аккаунта…' : 'Выйти из аккаунта'}
    </SettingsAction>
  );

  return (
    <div>
      {state.hasPending ? (
        <DiscardChanges
          description='Неотправленные изменения будут удалены с этого устройства.'
          title='Выйти из аккаунта?'
          onConfirm={functions.logout}
        >
          {action}
        </DiscardChanges>
      ) : (
        action
      )}
      {state.isError && (
        <p className='px-4 pb-3 text-sm text-danger' role='alert'>
          Не удалось выйти из аккаунта. Попробуйте ещё раз.
        </p>
      )}
    </div>
  );
};
