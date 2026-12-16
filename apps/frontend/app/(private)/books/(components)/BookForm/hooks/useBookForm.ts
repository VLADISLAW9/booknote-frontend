import { zodResolver } from '@hookform/resolvers/zod';
import { useBoolean, useDebounceValue, useMount } from '@siberiacancode/reactuse';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

import type { BookLookupDto, BookResponseDto } from '@/generated/api';

import {
  getApiBooksIsbnByIsbn,
  usePatchApiBookByIdMutation,
  usePostApiBooksMutation
} from '@/generated/api';
import { ROUTES } from '@/src/utils/constants';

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

export const useBookForm = ({ action, initialValues }: UseBookFormParams) => {
  const router = useRouter();

  const patchApiBookByIdMutation = usePatchApiBookByIdMutation();
  const postApiBooksMutation = usePostApiBooksMutation();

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
  const isCoverUrl = /^https?:\/\//i.test(debouncedCover) && URL.canParse(debouncedCover);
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
      const response = await getApiBooksIsbnByIsbn({ path: { isbn } });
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
    if (action === 'add') {
      const postApiBooksMutationResponse = await postApiBooksMutation
        .mutateAsync({
          body: {
            ...data,
            currentPage: data.readingStatus === 'Прочитано' ? data.totalPages : data.currentPage
          }
        })
        .catch(() => null);

      if (!postApiBooksMutationResponse?.data.success) {
        toast.error('Не удалось добавить книгу. Попробуйте ещё раз.');
        return;
      }

      toast.success('Книга добавлена');
      router.push(ROUTES.BOOK(postApiBooksMutationResponse.data.data.id));
    }

    if (action === 'edit') {
      const patchApiBookByIdMutationResponse = await patchApiBookByIdMutation
        .mutateAsync({
          body: data,
          path: { id: initialValues.id }
        })
        .catch(() => null);
      if (!patchApiBookByIdMutationResponse?.data.success) {
        toast.error('Не удалось сохранить изменения. Попробуйте ещё раз.');
        return;
      }
      toast.success('Изменения сохранены');

      router.push(ROUTES.BOOK(patchApiBookByIdMutationResponse.data.data.id));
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
      loading: searching || postApiBooksMutation.isPending || patchApiBookByIdMutation.isPending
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
