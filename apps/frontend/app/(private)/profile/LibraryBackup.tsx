'use client';

import type { ChangeEvent } from 'react';

import { ResponseError } from '@siberiacancode/fetches';
import { DownloadIcon, UploadIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { z } from 'zod';

import { getApiBooks, postApiBooksImport } from '@/generated/api';
import { Button } from '@/src/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/src/components/ui/dialog';

import { SettingsAction } from './SettingsAction';

const BACKUP_VERSION = 1;
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const optionalBackupText = z.string().nullish();
const optionalBackupPageCount = z.number().int().nonnegative().nullish();
const libraryBackupSchema = z.object({
  version: z.literal(BACKUP_VERSION),
  books: z.array(
    z.object({
      title: z.string().trim().min(1),
      author: z.string().trim().min(1),
      genre: optionalBackupText,
      totalPages: optionalBackupPageCount,
      currentPage: optionalBackupPageCount,
      readingStatus: z.preprocess(
        (value) => (typeof value === 'string' ? value.trim() || undefined : (value ?? undefined)),
        z.enum(['Не прочитано', 'Прочитано', 'Читаю']).optional()
      ),
      cover: optionalBackupText,
      annotation: optionalBackupText,
      startedAt: optionalBackupText,
      finishedAt: optionalBackupText
    })
  )
});

export const LibraryBackup = () => {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File>();
  const [operation, setOperation] = useState<'export' | 'import' | null>(null);
  const [feedback, setFeedback] = useState<{ error: boolean; message: string }>();

  const exportLibrary = async () => {
    setFeedback(undefined);
    setOperation('export');

    try {
      const response = await getApiBooks();
      if (!response.data.success) throw new Error('Books could not be loaded');

      const books = response.data.data.map((book) => ({
        title: book.title,
        author: book.author,
        genre: book.genre,
        totalPages: book.totalPages,
        currentPage: book.currentPage,
        readingStatus: book.readingStatus,
        cover: book.cover,
        annotation: book.annotation,
        startedAt: book.startedAt,
        finishedAt: book.finishedAt
      }));
      const json = JSON.stringify({ version: BACKUP_VERSION, books });
      const backup = new Blob([json], { type: 'application/json' });
      if (backup.size > MAX_FILE_SIZE) {
        setFeedback({
          error: true,
          message: 'Копия превышает 5 МБ. Такой файл нельзя восстановить через импорт.'
        });
        return;
      }

      const url = URL.createObjectURL(backup);
      const link = document.createElement('a');
      link.href = url;
      link.download = `booknote-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setFeedback({ error: true, message: 'Не удалось выгрузить книги. Попробуй ещё раз.' });
    } finally {
      setOperation(null);
    }
  };

  const selectFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = '';
    if (!file) return;

    if (file.size > MAX_FILE_SIZE) {
      setFeedback({ error: true, message: 'Файл должен быть не больше 5 МБ.' });
      return;
    }

    setFeedback(undefined);
    setSelectedFile(file);
  };

  const importLibrary = async () => {
    if (!selectedFile) return;

    const file = selectedFile;
    setSelectedFile(undefined);
    setFeedback(undefined);
    setOperation('import');

    try {
      const contents: unknown = JSON.parse((await file.text()).replace(/^\uFEFF/, ''));
      const backup = libraryBackupSchema.safeParse(contents);
      if (!backup.success) {
        const bookIndex = backup.error.issues[0]?.path[1];
        const message =
          typeof bookIndex === 'number'
            ? `Проверь данные книги №${bookIndex + 1} в файле.`
            : 'Выбери JSON-файл библиотеки Booknote.';
        setFeedback({ error: true, message });
        return;
      }

      const response = await postApiBooksImport({ body: backup.data });
      if (!response.data.success) throw new Error('Books could not be imported');

      setFeedback({ error: false, message: `Добавлено книг: ${response.data.data.importedCount}` });
      router.refresh();
    } catch (error) {
      let message = 'Не удалось загрузить книги. Попробуй ещё раз.';
      if (error instanceof SyntaxError) message = 'Файл содержит некорректный JSON.';
      if (error instanceof ResponseError && error.response.status === 400) {
        const response = error.response.data as { error?: unknown } | undefined;
        if (typeof response?.error === 'string') message = response.error;
      }
      setFeedback({ error: true, message });
    } finally {
      setOperation(null);
    }
  };

  return (
    <section aria-labelledby='library-backup-heading' className='grid gap-3'>
      <h2 className='text-base' id='library-backup-heading'>
        Резервная копия
      </h2>
      <div className='divide-y divide-current/10 overflow-hidden rounded-3xl border border-current/10 bg-white/30'>
        <SettingsAction
          detail='JSON'
          disabled={operation !== null}
          icon={<DownloadIcon />}
          onClick={exportLibrary}
        >
          {operation === 'export' ? 'Скачиваем копию…' : 'Скачать копию'}
        </SettingsAction>
        <SettingsAction
          detail='JSON'
          disabled={operation !== null}
          icon={<UploadIcon />}
          onClick={() => fileInputRef.current?.click()}
        >
          {operation === 'import' ? 'Импортируем книги…' : 'Импортировать книги'}
        </SettingsAction>
      </div>
      <input
        hidden
        ref={fileInputRef}
        accept='.json,application/json'
        type='file'
        onChange={selectFile}
      />
      <Dialog
        open={Boolean(selectedFile)}
        onOpenChange={(open) => {
          if (!open) setSelectedFile(undefined);
        }}
      >
        <DialogContent
          aria-describedby={undefined}
          className='max-h-[90dvh] w-[calc(100%_-_2rem)] overflow-y-auto'
        >
          <DialogTitle>Импортировать книги?</DialogTitle>
          <div className='grid gap-4'>
            <p className='font-semibold wrap-anywhere'>{selectedFile?.name}</p>
            <p>Книги из файла будут добавлены к коллекции. Повторный импорт создаст дубликаты.</p>
            <div className='flex flex-wrap justify-end gap-2'>
              <Button type='button' onClick={() => setSelectedFile(undefined)}>
                Отмена
              </Button>
              <Button type='button' variant='default' onClick={importLibrary}>
                Импортировать
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      {feedback && (
        <p
          className={feedback.error ? 'text-sm text-danger' : 'text-sm'}
          role={feedback.error ? 'alert' : 'status'}
        >
          {feedback.message}
        </p>
      )}
    </section>
  );
};
