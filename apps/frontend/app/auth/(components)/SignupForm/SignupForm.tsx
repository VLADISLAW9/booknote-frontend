import { LockIcon, MailIcon, UserIcon } from 'lucide-react';

import { FormInput } from '@/src/components/Field/FormInput';
import { Button } from '@/src/components/ui/button';

import { useSignupForm } from './hooks';

export const SignupForm = () => {
  const { form, state, functions } = useSignupForm();

  return (
    <form noValidate className='flex flex-col gap-5.5' onSubmit={functions.onSubmit}>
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
      {form.formState.errors.root?.message && (
        <p className='text-[0.85rem] text-danger' role='alert'>
          {form.formState.errors.root.message}
        </p>
      )}
      <Button
        aria-busy={state.loading}
        className='mt-2.5 w-full'
        disabled={state.loading}
        size='lg'
        type='submit'
        variant='default'
      >
        Зарегистрироваться
      </Button>
    </form>
  );
};
