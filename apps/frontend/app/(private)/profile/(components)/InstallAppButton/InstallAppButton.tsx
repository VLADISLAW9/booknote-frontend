'use client';

import { DownloadIcon } from 'lucide-react';

import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/src/components/ui/dialog';

import { SettingsAction } from '../SettingsAction/SettingsAction';
import { useInstallAppButton } from './hooks';

export const InstallAppButton = () => {
  const { state, functions } = useInstallAppButton();
  if (state.installed) return null;

  return (
    <>
      <SettingsAction icon={<DownloadIcon />} onClick={functions.onInstall}>
        Установить приложение
      </SettingsAction>
      <Dialog open={Boolean(state.instructions)} onOpenChange={functions.onOpenChange}>
        <DialogContent>
          <DialogTitle>Установить Booknote</DialogTitle>
          <DialogDescription>
            {state.instructions === 'ios'
              ? 'Откройте Booknote в Safari, нажмите «Поделиться», выберите «На экран Домой» и нажмите «Добавить».'
              : 'Откройте меню браузера и выберите «Установить приложение» или «Добавить на главный экран». Если такого пункта нет, откройте сайт по HTTPS в Chrome или Edge.'}
          </DialogDescription>
        </DialogContent>
      </Dialog>
    </>
  );
};
