import { zodResolver } from '@hookform/resolvers/zod';
import { ResponseError } from '@siberiacancode/fetches';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';

import { activateLibrary } from '@/app/(private)/(helpers)/offlineLibrary';
import { usePostApiAuthRegisterMutation } from '@/generated/api';
import { MOBILE_BUILD, MOBILE_SIGNED_IN, ROUTES } from '@/src/utils/constants';

import type { SignupFormValues } from '../../../(constants)';

import { signupFormSchema } from '../../../(constants)';

export const useSignupForm = () => {
  const router = useRouter();
  const postAuthRegisterMutation = usePostApiAuthRegisterMutation({
    params: { networkMode: 'always' }
  });

  const signupForm = useForm<SignupFormValues>({
    defaultValues: { email: '', password: '', name: '', confirmPassword: '' },
    resolver: zodResolver(signupFormSchema)
  });

  const onSubmit = signupForm.handleSubmit(async ({ email, name, password }) => {
    if (!navigator.onLine) {
      signupForm.setError('root', { message: 'Для регистрации нужен интернет.' });
      return;
    }
    try {
      const response = await postAuthRegisterMutation.mutateAsync({
        body: { email, name, password },
        config: { signal: AbortSignal.timeout(15_000) }
      });
      if (!response.data.success) {
        signupForm.setError('root', {
          message: 'Не удалось зарегистрироваться. Попробуйте позже.'
        });
        return;
      }
      await activateLibrary(response.data.data.user.id).catch(() => undefined);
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

    if (MOBILE_BUILD) window.location.replace(MOBILE_SIGNED_IN);
    else router.push(ROUTES.BOOKS);
  });

  return {
    form: signupForm,
    state: { loading: postAuthRegisterMutation.isPending },
    functions: { onSubmit }
  };
};
