'use client';

import { DownloadIcon, UploadIcon } from 'lucide-react';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle
} from '@/src/components/ui/alert-dialog';

import { SettingsAction } from '../SettingsAction/SettingsAction';
import { useLibraryBackup } from './hooks';

export const LibraryBackup = () => {
  const { state, functions } = useLibraryBackup();

  return (
    <section aria-labelledby='library-backup-heading' className='grid gap-3'>
      <h2 className='text-base' id='library-backup-heading'>
        Резервная копия
      </h2>
      <div className='divide-y divide-current/10 overflow-hidden rounded-3xl border border-current/10 bg-white/30'>
        <SettingsAction
          detail='JSON'
          disabled={state.operation !== null}
          icon={<DownloadIcon />}
          onClick={functions.exportLibrary}
        >
          {state.operation === 'export' ? 'Скачиваем копию…' : 'Скачать копию'}
        </SettingsAction>
        <SettingsAction
          detail='JSON'
          disabled={state.operation !== null}
          icon={<UploadIcon />}
          onClick={functions.chooseFile}
        >
          {state.operation === 'import' ? 'Импортируем книги…' : 'Импортировать книги'}
        </SettingsAction>
      </div>
      <AlertDialog
        open={Boolean(state.selectedFile)}
        onOpenChange={(open) => {
          if (!open) functions.closeDialog();
        }}
      >
        <AlertDialogContent className='max-h-[90dvh] w-[calc(100%_-_2rem)] overflow-y-auto'>
          <AlertDialogTitle>Импортировать книги?</AlertDialogTitle>
          <div className='grid gap-4'>
            <p className='font-semibold wrap-anywhere'>{state.selectedFile?.name}</p>
            <AlertDialogDescription>
              Книги из файла будут добавлены к коллекции. Повторный импорт создаст дубликаты.
            </AlertDialogDescription>
            <div className='flex flex-wrap justify-end gap-2'>
              <AlertDialogCancel>Отмена</AlertDialogCancel>
              <AlertDialogAction onClick={functions.importLibrary}>Импортировать</AlertDialogAction>
            </div>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
};
