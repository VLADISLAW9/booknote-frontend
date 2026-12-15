import { zodResolver } from '@hookform/resolvers/zod';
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
    const response = await postAuthRegisterMutation
      .mutateAsync({
        body: { email, name, password }
      })
      .catch(() => null);
    if (!response?.data.success) {
      signupForm.setError('root', {
        message: 'Не удалось зарегистрироваться. Проверьте данные или попробуйте позже.'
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
