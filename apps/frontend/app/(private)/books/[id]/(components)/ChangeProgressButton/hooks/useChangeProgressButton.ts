import { zodResolver } from '@hookform/resolvers/zod';
import { useDisclosure } from '@siberiacancode/reactuse';
import { useIsMutating, useMutation } from '@tanstack/react-query';
import { useRef } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

import type { BookResponseDto } from '@/generated/api';

import { progressMutationKey, useOffline } from '@/app/(private)/(hooks)';

import type { ChangeProgressFormValues } from '../constants';

import { changeProgressFormSchema } from '../constants';

export interface UseChangeProgressButtonParams {
  book: BookResponseDto;
}

export const useChangeProgressButton = ({ book }: UseChangeProgressButtonParams) => {
  const { currentPage, totalPages } = book;
  const { save } = useOffline();
  const openedBookRef = useRef(book);

  const changeProgressModal = useDisclosure();

  const mutationKey = [...progressMutationKey, book.id];
  const loading = useIsMutating({ mutationKey }) > 0;
  const progress = useMutation({
    mutationKey,
    networkMode: 'always',
    mutationFn: (page: number) => {
      const before = openedBookRef.current;
      return save(before, { ...before, currentPage: page });
    },
    onSuccess: () => {
      toast.success('Прогресс обновлён');
    },
    onError: () => {
      toast.error('Не удалось сохранить прогресс. Попробуйте ещё раз.');
    }
  });

  const changeProgressForm = useForm<ChangeProgressFormValues>({
    resolver: zodResolver(
      changeProgressFormSchema.refine(
        (data) => totalPages === 0 || data.currentPage <= totalPages,
        {
          message: 'Страница не может быть больше количества страниц',
          path: ['currentPage']
        }
      )
    ),
    defaultValues: { currentPage: currentPage ?? 0 }
  });

  const page = useWatch({ control: changeProgressForm.control, name: 'currentPage' });
  const valid = Number.isInteger(page) && page >= 0 && (!totalPages || page <= totalPages);
  const changePage = (value: number) => {
    changeProgressForm.setValue('currentPage', value, {
      shouldDirty: true,
      shouldValidate: changeProgressForm.getFieldState('currentPage').invalid
    });
  };

  const openDialog = () => {
    openedBookRef.current = book;
    changeProgressForm.reset({ currentPage: currentPage ?? 0 });
    changeProgressModal.open();
  };

  const onSubmit = changeProgressForm.handleSubmit(({ currentPage }) => {
    if (loading) return;
    progress.mutate(currentPage);
    changeProgressModal.close();
  });

  return {
    features: { changeProgressModal },
    state: { loading, page: valid ? page : currentPage, delta: valid ? page - currentPage : 0 },
    form: changeProgressForm,
    functions: { changePage, openDialog, onSubmit }
  };
};
