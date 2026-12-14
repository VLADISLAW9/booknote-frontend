'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { ResponseError } from '@siberiacancode/fetches';
import { Trash2Icon } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { deleteApiAuthMe } from '@/generated/api';
import { FormInput } from '@/src/components/Field/FormInput';
import { Button } from '@/src/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/src/components/ui/dialog';
import { ROUTES } from '@/src/utils/constants';

import { SettingsAction } from './SettingsAction';

const deleteAccountSchema = z.object({
  email: z.string().trim().pipe(z.email('Введите email аккаунта')),
  password: z.string().min(8, 'Введите текущий пароль')
});

type DeleteAccountValues = z.infer<typeof deleteAccountSchema>;

export const DeleteAccountButton = () => {
  const [open, setOpen] = useState(false);
  const form = useForm<DeleteAccountValues>({
    resolver: zodResolver(deleteAccountSchema),
    defaultValues: { email: '', password: '' }
  });

  const onOpenChange = (nextOpen: boolean) => {
    if (form.formState.isSubmitting) return;

    if (!nextOpen) {
      form.reset();
    }

    setOpen(nextOpen);
  };

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await deleteApiAuthMe({ body: values });
      window.location.replace(ROUTES.AUTH);
    } catch (error) {
      const credentialsRejected = error instanceof ResponseError && error.response.status === 401;
      form.setError('root', {
        message: credentialsRejected
          ? 'Не удалось подтвердить данные. Проверьте email и пароль.'
          : 'Не удалось удалить аккаунт. Попробуйте ещё раз.'
      });
    }
  });

  return (
    <>
      <SettingsAction destructive icon={<Trash2Icon />} onClick={() => onOpenChange(true)}>
        Удалить аккаунт
      </SettingsAction>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent
          aria-describedby={undefined}
          className='max-h-[90dvh] w-[calc(100%_-_2rem)] overflow-y-auto'
        >
          <DialogTitle>Удалить аккаунт?</DialogTitle>
          <form noValidate className='grid gap-4' onSubmit={onSubmit}>
            <p>Профиль и все книги будут удалены без возможности восстановления.</p>
            <FormInput
              required
              autoComplete='email'
              control={form.control}
              disabled={form.formState.isSubmitting}
              label='Email аккаунта'
              name='email'
              type='email'
            />
            <FormInput
              required
              autoComplete='current-password'
              control={form.control}
              disabled={form.formState.isSubmitting}
              label='Текущий пароль'
              name='password'
              type='password'
            />
            {form.formState.errors.root?.message && (
              <p className='text-sm text-danger' role='alert'>
                {form.formState.errors.root.message}
              </p>
            )}
            <div className='flex flex-wrap justify-end gap-2'>
              <Button
                disabled={form.formState.isSubmitting}
                type='button'
                onClick={() => onOpenChange(false)}
              >
                Отмена
              </Button>
              <Button
                aria-busy={form.formState.isSubmitting}
                disabled={form.formState.isSubmitting}
                type='submit'
                variant='destructive'
              >
                Удалить аккаунт
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
};
