import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';

import { usePostApiAuthLoginMutation } from '@/generated/api';
import { ROUTES } from '@/src/utils/constants';

import type { LoginFormValues } from '../../../(constants)';

import { loginFormSchema } from '../../../(constants)';

export const useLoginForm = () => {
  const router = useRouter();
  const postAuthLoginMutation = usePostApiAuthLoginMutation();

  const loginForm = useForm<LoginFormValues>({
    defaultValues: { email: '', password: '' },
    resolver: zodResolver(loginFormSchema)
  });

  const onSubmit = loginForm.handleSubmit(async (data) => {
    const response = await postAuthLoginMutation.mutateAsync({ body: data }).catch(() => null);
    if (!response?.data.success) {
      loginForm.setError('root', {
        message: 'Не удалось войти. Проверьте почту и пароль.'
      });
      return;
    }

    router.push(ROUTES.BOOKS);
  });

  return {
    form: loginForm,
    state: { loading: postAuthLoginMutation.isPending },
    functions: { onSubmit }
  };
};
