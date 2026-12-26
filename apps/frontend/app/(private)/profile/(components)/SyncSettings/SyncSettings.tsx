'use client';

import { CloudAlertIcon, CloudCheckIcon, CloudOffIcon, CloudSyncIcon } from 'lucide-react';

import { useOffline } from '@/app/(private)/(hooks)';

const states = {
  idle: { icon: CloudCheckIcon, label: 'Готово' },
  offline: { icon: CloudOffIcon, label: 'Без сети' },
  storage: { icon: CloudAlertIcon, label: 'Нет памяти' },
  login: { icon: CloudAlertIcon, label: 'Нужен вход' },
  saving: { icon: CloudSyncIcon, label: 'Отправка…' },
  waiting: { icon: CloudOffIcon, label: 'Ждём связи' },
  unavailable: { icon: CloudAlertIcon, label: 'На устройстве' }
};

export const SyncSettings = () => {
  const { online, status, pending } = useOffline();
  const current = status === 'idle' && pending.length ? 'saving' : status;
  const { icon: Icon, label } = online ? states[current] : states.offline;

  return (
    <div className='flex min-h-13 items-center gap-3 px-4 py-3 text-sm font-medium' role='status'>
      <Icon aria-hidden='true' className='size-5 shrink-0' />
      <span className='min-w-0 flex-1'>Синхронизация</span>
      <span className='text-right text-xs text-muted'>
        {label}
        {pending.length > 0 && ` · ${pending.length}`}
      </span>
    </div>
  );
};
