import { zodResolver } from '@hookform/resolvers/zod';
import { ResponseError } from '@siberiacancode/fetches';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';

import { usePostApiAuthRegisterMutation } from '@/generated/api';
import { ROUTES } from '@/src/utils/constants';

import type { SignupFormValues } from '../../../(constants)';

import { signupFormSchema } from '../../../(constants)';

export const useSignupForm = () => {
  const router = useRouter();
  const postAuthRegisterMutation = usePostApiAuthRegisterMutation();

  const signupForm = useForm<SignupFormValues>({
    defaultValues: { email: '', password: '', name: '', confirmPassword: '' },
    resolver: zodResolver(signupFormSchema)
  });

  const onSubmit = signupForm.handleSubmit(async ({ email, name, password }) => {
    try {
      const response = await postAuthRegisterMutation.mutateAsync({
        body: { email, name, password }
      });
      if (!response.data.success) {
        signupForm.setError('root', {
          message: 'Не удалось зарегистрироваться. Попробуйте позже.'
        });
        return;
      }
    } catch (error) {
      if (error instanceof ResponseError) {
        if (error.response.status === 409) {
          signupForm.setError('email', {
            message: 'Этот адрес уже зарегистрирован. Перейдите на вкладку «Войти».'
          });
          return;
        }

        const data = error.response.data as { error?: unknown } | null;
        const message =
          error.response.status === 400 && typeof data?.error === 'string'
            ? data.error
            : 'Ошибка сервера при регистрации. Попробуйте позже.';
        signupForm.setError('root', { message });
        return;
      }

      signupForm.setError('root', {
        message: 'Не удалось связаться с сервером. Проверьте подключение и повторите попытку.'
      });
      return;
    }

    router.push(ROUTES.BOOKS);
  });

  return {
    form: signupForm,
    state: { loading: postAuthRegisterMutation.isPending },
    functions: { onSubmit }
  };
};
