import { zodResolver } from '@hookform/resolvers/zod';
import { useDebounceValue } from '@siberiacancode/reactuse';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

import type { BookResponseDto } from '@/generated/api';

import { usePatchApiBookByIdMutation, usePostApiBooksMutation } from '@/generated/api';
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
  const showReadingFields = isEditing || readingStatus !== 'Не прочитано';
  const showCurrentPage = isEditing || readingStatus === 'Читаю';

  const onCoverError = () => setFailedCover(previewSrc);

  const onReadingStatusChange = (value: string) => {
    booksForm.setValue('readingStatus', booksFormSchema.shape.readingStatus.parse(value), {
      shouldDirty: true,
      shouldValidate: booksForm.formState.isSubmitted
    });

    if (action === 'edit') return;

    if (value !== 'Читаю') booksForm.resetField('currentPage');
    if (value === 'Не прочитано') booksForm.resetField('totalPages');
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
      showReadingFields,
      showCurrentPage,
      loading: postApiBooksMutation.isPending || patchApiBookByIdMutation.isPending
    },
    form: booksForm,
    functions: { onCoverError, onReadingStatusChange, onSubmit }
  };
};
