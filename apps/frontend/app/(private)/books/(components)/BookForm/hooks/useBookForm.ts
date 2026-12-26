import { zodResolver } from '@hookform/resolvers/zod';
import { useBoolean, useDebounceValue, useMount } from '@siberiacancode/reactuse';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

import type { BookLookupDto, BookResponseDto } from '@/generated/api';

import { useOffline } from '@/app/(private)/(hooks)';
import { getApiBooksIsbnByIsbn } from '@/generated/api';
import { withSession } from '@/src/utils/api/session';
import { ROUTES } from '@/src/utils/constants';
import { isImageUrl } from '@/src/utils/helpers';

import type { BooksFormValues } from '../constants';

import { booksFormSchema } from '../constants';

interface BookAddFormParams {
  action: 'add';
  initialValues?: never;
}

interface BookEditFormParams {
  action: 'edit';
  initialValues: BookResponseDto;
}

export type UseBookFormParams = BookAddFormParams | BookEditFormParams;

export const useBookForm = ({ action, initialValues: bookAtOpen }: UseBookFormParams) => {
  // Compare against the version the reader opened even if a refetch finishes during editing.
  const [initialValues] = useState(bookAtOpen);
  const router = useRouter();
  const offline = useOffline();

  const booksForm = useForm<BooksFormValues>({
    resolver: zodResolver(booksFormSchema),
    defaultValues: {
      isbn: initialValues?.isbn ?? '',
      publisher: initialValues?.publisher ?? '',
      publishedYear: initialValues?.publishedYear ?? '',
      annotation: initialValues?.annotation ?? '',
      startedAt: initialValues?.startedAt?.slice(0, 10) ?? '',
      finishedAt: initialValues?.finishedAt?.slice(0, 10) ?? '',
      title: initialValues?.title ?? '',
      author: initialValues?.author ?? '',
      genre: initialValues?.genre ?? '',
      cover: initialValues?.cover ?? '',
      totalPages: initialValues?.totalPages || Number.NaN,
      currentPage: initialValues?.currentPage ?? 0,
      readingStatus: initialValues?.readingStatus ?? 'Не прочитано'
    }
  });

  const readingStatus = useWatch({ control: booksForm.control, name: 'readingStatus' });
  const cover = useWatch({ control: booksForm.control, name: 'cover' }).trim();
  const debouncedCover = useDebounceValue(cover, 350);
  const [failedCover, setFailedCover] = useState<string>();
  const isCoverUrl = isImageUrl(debouncedCover);
  const isLocalCover = /^\/(?![/\\])/.test(debouncedCover);
  const previewSrc =
    cover && (isCoverUrl || isLocalCover) && debouncedCover !== failedCover
      ? debouncedCover
      : '/book-cover.svg';
  const isEditing = action === 'edit';
  const [headerActions, setHeaderActions] = useState<HTMLElement | null>(null);
  useMount(() => {
    if (action === 'add') setHeaderActions(document.getElementById('header-actions'));
  });

  const [scanning, toggleScanning] = useBoolean();
  const [searching, setSearching] = useState(false);
  const [pendingBook, setPendingBook] = useState<BookLookupDto>();
  const applyBook = (book: BookLookupDto) => {
    const current = booksForm.getValues();
    setPendingBook(undefined);
    booksForm.reset(
      {
        ...current,
        isbn: book.isbn,
        title: book.title,
        author: book.author ?? '',
        publisher: book.publisher ?? '',
        publishedYear: book.publishedYear ?? '',
        genre: book.genre ?? '',
        cover: book.cover ?? '',
        annotation: book.annotation ?? '',
        totalPages: book.totalPages || Number.NaN
      },
      { keepDefaultValues: true }
    );
    toast.success('Книга найдена. Проверьте данные перед добавлением.');
  };
  const lookup = async (isbn: string) => {
    toggleScanning(false);
    const current = booksForm.getValues();
    const hasDetails = Boolean(
      current.title ||
      current.author ||
      current.genre ||
      current.totalPages ||
      current.publisher ||
      current.publishedYear ||
      current.cover ||
      current.annotation
    );
    setSearching(true);
    try {
      const response = await withSession(() => getApiBooksIsbnByIsbn({ path: { isbn } }));
      if (!response.data.success) throw new Error('Lookup failed');
      const book = response.data.data;
      if (hasDetails) setPendingBook(book);
      else applyBook(book);
    } catch {
      toast.error('Не удалось найти книгу. Попробуйте отсканировать штрихкод ещё раз.');
    } finally {
      setSearching(false);
    }
  };
  const showCurrentPage = isEditing || readingStatus === 'Читаю';

  const onCoverError = () => setFailedCover(previewSrc);

  const onReadingStatusChange = (value: string) => {
    booksForm.setValue('readingStatus', booksFormSchema.shape.readingStatus.parse(value), {
      shouldDirty: true,
      shouldValidate: booksForm.formState.isSubmitted
    });

    if (action === 'edit') return;

    if (value !== 'Читаю') booksForm.resetField('currentPage');
  };

  const onSubmit = booksForm.handleSubmit(async (data) => {
    if (!offline.data) {
      toast.error('Библиотека ещё не загружена');
      return;
    }
    const now = new Date().toISOString();
    const book: BookResponseDto = {
      ...data,
      title: data.title.trim(),
      author: data.author.trim(),
      currentPage:
        action === 'add' && data.readingStatus === 'Прочитано' ? data.totalPages : data.currentPage,
      id: initialValues?.id ?? crypto.randomUUID(),
      userId: offline.data.userId,
      createdAt: initialValues?.createdAt ?? now,
      updatedAt: now
    };
    try {
      await offline.save(initialValues ?? null, book);
      toast.success(action === 'add' ? 'Книга добавлена' : 'Изменения сохранены');
      if (offline.localNavigation) window.history.replaceState(null, '', ROUTES.BOOK(book.id));
      else if (!offline.online) window.location.assign(ROUTES.BOOK(book.id));
      else router.push(ROUTES.BOOK(book.id));
    } catch {
      toast.error('Не удалось сохранить книгу. Проверьте данные и повторите попытку.');
    }
  });

  return {
    state: {
      previewSrc,
      pendingBook,
      headerActions,
      scanning,
      searching,
      showCurrentPage,
      loading: searching || booksForm.formState.isSubmitting,
      canScan: offline.online && offline.status !== 'login' && offline.status !== 'waiting'
    },
    form: booksForm,
    functions: {
      replaceBook: () => pendingBook && applyBook(pendingBook),
      cancelReplace: () => setPendingBook(undefined),
      openScanner: () => toggleScanning(true),
      closeScanner: () => toggleScanning(false),
      lookup,
      onCoverError,
      onReadingStatusChange,
      onSubmit
    }
  };
};
