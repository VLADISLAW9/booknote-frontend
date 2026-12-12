import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';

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

export const useBooksForm = ({ action, initialValues }: UseBookFormParams) => {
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

  const onReadingStatusChange = (value: string) => {
    booksForm.setValue('readingStatus', booksFormSchema.shape.readingStatus.parse(value), {
      shouldDirty: true,
      shouldValidate: booksForm.formState.isSubmitted
    });

    if (action === 'edit') return;

    if (value !== 'Читаю') booksForm.resetField('currentPage');
    if (value !== 'Прочитано') booksForm.resetField('finishedAt');
    if (value === 'Не прочитано') {
      booksForm.resetField('totalPages');
      booksForm.resetField('startedAt');
    }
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
        booksForm.setError('root', { message: 'Не удалось добавить книгу. Попробуйте ещё раз.' });
        return;
      }

      router.push(ROUTES.BOOK(postApiBooksMutationResponse.data.data.id));
    }

    if (action === 'edit') {
      const patchApiBookByIdMutationResponse = await patchApiBookByIdMutation.mutateAsync({
        body: data,
        path: { id: initialValues.id }
      });

      if (!patchApiBookByIdMutationResponse.data.success) return;

      router.push(ROUTES.BOOK(patchApiBookByIdMutationResponse.data.data.id));
    }
  });

  return {
    state: {
      loading: postApiBooksMutation.isPending || patchApiBookByIdMutation.isPending
    },
    form: booksForm,
    functions: { onReadingStatusChange, onSubmit }
  };
};
