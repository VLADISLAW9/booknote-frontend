import { LockIcon, MailIcon } from 'lucide-react';

import { FormInput } from '@/src/components/Field/FormInput';
import { Button } from '@/src/components/ui/button';

import { useLoginForm } from './hooks';

export const LoginForm = () => {
  const { form, state, functions } = useLoginForm();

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
        autoComplete='current-password'
        control={form.control}
        disabled={state.loading}
        icon={<LockIcon />}
        label='Пароль'
        name='password'
        placeholder='Введите пароль'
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
        Войти
      </Button>
    </form>
  );
};
