import { ResponseError } from '@siberiacancode/fetches';
import { useFileDialog } from '@siberiacancode/reactuse';
import { useState } from 'react';
import { toast } from 'sonner';

import { projectBooks } from '@/app/(private)/(helpers)/offlineLibrary';
import { useLibraryCache, useOffline } from '@/app/(private)/(hooks)';
import { postApiBooksImport } from '@/generated/api';
import { withSession } from '@/src/utils/api/session';
import { MOBILE_BUILD } from '@/src/utils/constants';

import { BACKUP_VERSION, libraryBackupSchema, MAX_FILE_SIZE } from '../constants';

export const useLibraryBackup = () => {
  const library = useLibraryCache();
  const { data, pending, online, status } = useOffline();
  const canImport = online && status !== 'login' && status !== 'waiting';
  const [operation, setOperation] = useState<'export' | 'import' | null>(null);

  const exportLibrary = async () => {
    setOperation('export');

    try {
      const source = data && projectBooks(data, pending);
      if (!source) throw new Error('Books could not be loaded');

      const books = source.map((book) => ({
        title: book.title,
        author: book.author,
        genre: book.genre,
        totalPages: book.totalPages,
        currentPage: book.currentPage,
        readingStatus: book.readingStatus,
        cover: book.cover,
        isbn: book.isbn,
        publisher: book.publisher,
        publishedYear: book.publishedYear,
        annotation: book.annotation,
        startedAt: book.startedAt,
        finishedAt: book.finishedAt
      }));
      const json = JSON.stringify({ version: BACKUP_VERSION, books });
      const backup = new Blob([json], { type: 'application/json' });
      if (backup.size > MAX_FILE_SIZE) {
        toast.error('Копия превышает 5 МБ. Такой файл нельзя восстановить через импорт.');
        return;
      }

      const name = `booknote-${new Date().toISOString().slice(0, 10)}.json`;
      if (MOBILE_BUILD) {
        const { shareBackup } = await import('@/app/(private)/(helpers)/nativeBackup');
        await shareBackup(name, json);
        return;
      }
      const url = URL.createObjectURL(backup);
      const link = document.createElement('a');
      link.href = url;
      link.download = name;
      document.body.append(link);
      link.click();
      link.remove();
      toast.success('Резервная копия подготовлена');
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      toast.error('Не удалось выгрузить книги. Попробуй ещё раз.');
    } finally {
      setOperation(null);
    }
  };

  const fileDialog = useFileDialog(
    (files) => {
      const file = files?.[0];
      if (!file) return;
      if (file.size > MAX_FILE_SIZE) {
        toast.error('Файл должен быть не больше 5 МБ.');
      }
    },
    { accept: '.json,application/json', multiple: false, reset: true }
  );

  const file = fileDialog.value?.[0];
  const selectedFile = file && file.size <= MAX_FILE_SIZE ? file : undefined;

  const importLibrary = async () => {
    if (!selectedFile) return;

    fileDialog.reset();
    setOperation('import');

    try {
      const contents: unknown = JSON.parse((await selectedFile.text()).replace(/^\uFEFF/, ''));
      const backup = libraryBackupSchema.safeParse(contents);
      if (!backup.success) {
        const bookIndex = backup.error.issues[0]?.path[1];
        const message =
          typeof bookIndex === 'number'
            ? `Проверь данные книги №${bookIndex + 1} в файле.`
            : 'Выбери JSON-файл библиотеки Booknote.';
        toast.error(message);
        return;
      }

      const response = await withSession(() => postApiBooksImport({ body: backup.data }));
      if (!response.data.success) throw new Error('Books could not be imported');

      toast.success(`Добавлено книг: ${response.data.data.importedCount}`);
      await library.refresh();
    } catch (error) {
      let message = 'Не удалось загрузить книги. Попробуй ещё раз.';
      if (error instanceof SyntaxError) message = 'Файл содержит некорректный JSON.';
      if (error instanceof ResponseError && error.response.status === 400) {
        const response = error.response.data as { error?: unknown } | undefined;
        if (typeof response?.error === 'string') message = response.error;
      }
      toast.error(message);
    } finally {
      setOperation(null);
    }
  };

  return {
    state: { selectedFile, operation, canImport },
    functions: {
      exportLibrary,
      importLibrary,
      closeDialog: fileDialog.reset,
      chooseFile: () => fileDialog.open()
    }
  };
};
