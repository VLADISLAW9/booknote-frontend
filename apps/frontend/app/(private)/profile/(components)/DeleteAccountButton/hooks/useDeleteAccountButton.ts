import { zodResolver } from '@hookform/resolvers/zod';
import { ResponseError } from '@siberiacancode/fetches';
import { useDisclosure } from '@siberiacancode/reactuse';
import { useForm } from 'react-hook-form';

import { clearLibrary } from '@/app/(private)/(helpers)/offlineLibrary';
import { deleteApiAuthMe } from '@/generated/api';
import { ROUTES } from '@/src/utils/constants';

import type { DeleteAccountValues } from '../constants';

import { deleteAccountSchema } from '../constants';

export const useDeleteAccountButton = () => {
  const dialog = useDisclosure();
  const form = useForm<DeleteAccountValues>({
    resolver: zodResolver(deleteAccountSchema),
    defaultValues: { email: '', password: '' }
  });

  const onOpenChange = (nextOpen: boolean) => {
    if (form.formState.isSubmitting) return;

    if (!nextOpen) {
      form.reset();
    }

    dialog.toggle(nextOpen);
  };

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await deleteApiAuthMe({ body: values });
      try {
        await clearLibrary();
      } finally {
        window.location.replace(ROUTES.AUTH);
      }
    } catch (error) {
      const credentialsRejected = error instanceof ResponseError && error.response.status === 401;
      form.setError('root', {
        message: credentialsRejected
          ? 'Не удалось подтвердить данные. Проверьте email и пароль.'
          : 'Не удалось удалить аккаунт. Попробуйте ещё раз.'
      });
    }
  });

  return { form, state: { open: dialog.opened }, functions: { onOpenChange, onSubmit } };
};
