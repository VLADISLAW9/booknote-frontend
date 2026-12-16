import { zodResolver } from '@hookform/resolvers/zod';
import { useDisclosure } from '@siberiacancode/reactuse';
import { useParams, useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { usePatchApiBookByIdMutation } from '@/generated/api';

import type { ChangeProgressFormValues } from '../constants';

import { changeProgressFormSchema } from '../constants';

export interface UseChangeProgressButtonParams {
  currentPage?: number;
  totalPages: number;
}

export const useChangeProgressButton = ({
  currentPage,
  totalPages
}: UseChangeProgressButtonParams) => {
  const router = useRouter();
  const params = useParams<{ id: string }>();

  const changeProgressModal = useDisclosure();

  const patchApiBookByIdMutation = usePatchApiBookByIdMutation();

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

  const openDialog = () => {
    changeProgressForm.reset({ currentPage: currentPage ?? 0 });
    changeProgressModal.open();
  };

  const onSubmit = changeProgressForm.handleSubmit(async ({ currentPage }) => {
    const patchApiBookByIdMutationResponse = await patchApiBookByIdMutation
      .mutateAsync({
        body: { currentPage },
        path: { id: params.id }
      })
      .catch(() => null);

    if (!patchApiBookByIdMutationResponse?.data.success) {
      changeProgressForm.setError('root', {
        message: 'Не удалось обновить прогресс. Попробуйте ещё раз.'
      });
      return;
    }

    changeProgressModal.close();
    toast.success('Прогресс обновлён');
    router.refresh();
  });

  return {
    features: { changeProgressModal },
    state: { loading: patchApiBookByIdMutation.isPending },
    form: changeProgressForm,
    functions: { openDialog, onSubmit }
  };
};
