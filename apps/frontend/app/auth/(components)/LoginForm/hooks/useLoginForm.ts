import { zodResolver } from '@hookform/resolvers/zod';
import { ResponseError } from '@siberiacancode/fetches';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';

import { activateLibrary } from '@/app/(private)/(helpers)/offlineLibrary';
import { usePostApiAuthLoginMutation } from '@/generated/api';
import { MOBILE_BUILD, MOBILE_SIGNED_IN, ROUTES } from '@/src/utils/constants';

import type { LoginFormValues } from '../../../(constants)';

import { loginFormSchema } from '../../../(constants)';

export const useLoginForm = () => {
  const router = useRouter();
  const postAuthLoginMutation = usePostApiAuthLoginMutation({ params: { networkMode: 'always' } });

  const loginForm = useForm<LoginFormValues>({
    defaultValues: { email: '', password: '' },
    resolver: zodResolver(loginFormSchema)
  });

  const onSubmit = loginForm.handleSubmit(async (data) => {
    if (!navigator.onLine) {
      loginForm.setError('root', { message: 'Для входа нужен интернет.' });
      return;
    }
    try {
      const response = await postAuthLoginMutation.mutateAsync({
        body: data,
        config: { signal: AbortSignal.timeout(15_000) }
      });
      if (!response.data.success) throw new Error('Sign-in failed');
      await activateLibrary(response.data.data.user.id).catch(() => undefined);
    } catch (error) {
      loginForm.setError('root', {
        message:
          error instanceof ResponseError && error.response.status === 401
            ? 'Не удалось войти. Проверьте почту и пароль.'
            : 'Не удалось связаться с сервером. Проверьте подключение и повторите попытку.'
      });
      return;
    }

    if (MOBILE_BUILD) window.location.replace(MOBILE_SIGNED_IN);
    else router.push(ROUTES.BOOKS);
  });

  return {
    form: loginForm,
    state: { loading: postAuthLoginMutation.isPending },
    functions: { onSubmit }
  };
};
