import { Button } from 'glisse';
import { LockIcon, MailIcon, UserIcon } from 'lucide-react';

import { FormInput } from '@/src/components/Field/FormInput';

import { useSignupForm } from './hooks';

export const SignupForm = () => {
  const { form, state, functions } = useSignupForm();

  return (
    <form noValidate className='form-stack' onSubmit={functions.onSubmit}>
      <FormInput
        autoComplete='email'
        control={form.control}
        disabled={state.loading}
        icon={<MailIcon />}
        label='Почта'
        name='email'
        placeholder='Введите почту'
        type='email'
      />
      <FormInput
        autoComplete='name'
        control={form.control}
        disabled={state.loading}
        icon={<UserIcon />}
        label='Ваше имя'
        name='name'
        placeholder='Введите ваше имя'
        type='text'
      />
      <FormInput
        autoComplete='new-password'
        control={form.control}
        disabled={state.loading}
        icon={<LockIcon />}
        label='Пароль'
        name='password'
        placeholder='Введите пароль'
        type='password'
      />
      <FormInput
        autoComplete='new-password'
        control={form.control}
        disabled={state.loading}
        icon={<LockIcon />}
        label='Подтвердите пароль'
        name='confirmPassword'
        placeholder='Введите пароль снова'
        type='password'
      />
      <Button loading={state.loading} size='lg' type='submit' variant='filled'>
        Зарегистрироваться
      </Button>
    </form>
  );
};
