import type { ChangeEvent } from 'react';

import { ResponseError } from '@siberiacancode/fetches';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';

import { getApiBooks, postApiBooksImport } from '@/generated/api';

import { BACKUP_VERSION, libraryBackupSchema, MAX_FILE_SIZE } from '../constants';

export const useLibraryBackup = () => {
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

  const closeDialog = () => setSelectedFile(undefined);
  const chooseFile = () => fileInputRef.current?.click();

  return {
    refs: { fileInputRef },
    state: { selectedFile, operation, feedback },
    functions: { exportLibrary, importLibrary, selectFile, closeDialog, chooseFile }
  };
};
