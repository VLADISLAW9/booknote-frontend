'use client';

import { Trash2Icon } from 'lucide-react';

import { FormInput } from '@/src/components/Field/FormInput';
import { Button } from '@/src/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/src/components/ui/dialog';

import { SettingsAction } from '../SettingsAction/SettingsAction';
import { useDeleteAccountButton } from './hooks';

export const DeleteAccountButton = () => {
  const { state, functions, form } = useDeleteAccountButton();

  return (
    <>
      <SettingsAction
        destructive
        icon={<Trash2Icon />}
        onClick={() => functions.onOpenChange(true)}
      >
        Удалить аккаунт
      </SettingsAction>
      <Dialog open={state.open} onOpenChange={functions.onOpenChange}>
        <DialogContent
          aria-describedby={undefined}
          className='max-h-[90dvh] w-[calc(100%_-_2rem)] overflow-y-auto'
        >
          <DialogTitle>Удалить аккаунт?</DialogTitle>
          <form noValidate className='grid gap-4' onSubmit={functions.onSubmit}>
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
                onClick={() => functions.onOpenChange(false)}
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
