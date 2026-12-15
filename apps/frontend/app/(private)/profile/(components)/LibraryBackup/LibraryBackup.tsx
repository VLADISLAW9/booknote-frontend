'use client';

import { DownloadIcon, UploadIcon } from 'lucide-react';

import { Button } from '@/src/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/src/components/ui/dialog';

import { SettingsAction } from '../SettingsAction/SettingsAction';
import { useLibraryBackup } from './hooks';

export const LibraryBackup = () => {
  const { state, functions, refs } = useLibraryBackup();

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
      <input
        hidden
        ref={refs.fileInputRef}
        accept='.json,application/json'
        type='file'
        onChange={functions.selectFile}
      />
      <Dialog
        open={Boolean(state.selectedFile)}
        onOpenChange={(open) => {
          if (!open) functions.closeDialog();
        }}
      >
        <DialogContent
          aria-describedby={undefined}
          className='max-h-[90dvh] w-[calc(100%_-_2rem)] overflow-y-auto'
        >
          <DialogTitle>Импортировать книги?</DialogTitle>
          <div className='grid gap-4'>
            <p className='font-semibold wrap-anywhere'>{state.selectedFile?.name}</p>
            <p>Книги из файла будут добавлены к коллекции. Повторный импорт создаст дубликаты.</p>
            <div className='flex flex-wrap justify-end gap-2'>
              <Button type='button' onClick={functions.closeDialog}>
                Отмена
              </Button>
              <Button type='button' variant='default' onClick={functions.importLibrary}>
                Импортировать
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      {state.feedback && (
        <p
          className={state.feedback.error ? 'text-sm text-danger' : 'text-sm'}
          role={state.feedback.error ? 'alert' : 'status'}
        >
          {state.feedback.message}
        </p>
      )}
    </section>
  );
};
