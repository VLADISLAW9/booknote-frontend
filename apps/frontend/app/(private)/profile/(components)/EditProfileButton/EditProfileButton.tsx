'use client';

import { Pencil } from 'lucide-react';

import { FormInput } from '@/src/components/Field/FormInput';
import { Button } from '@/src/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/src/components/ui/dialog';

import type { UseEditProfileButtonParams } from './hooks';

import { ProfileAvatar } from '../ProfileAvatar/ProfileAvatar';
import { useEditProfileButton } from './hooks';

export const EditProfileButton = (props: UseEditProfileButtonParams) => {
  const { state, functions, form } = useEditProfileButton(props);

  return (
    <>
      <Button size='lg' type='button' onClick={functions.openForm}>
        <Pencil aria-hidden='true' data-icon='inline-start' />
        <span className='text-base font-semibold'>Редактировать профиль</span>
      </Button>
      <Dialog open={state.open} onOpenChange={functions.onOpenChange}>
        <DialogContent
          aria-describedby={undefined}
          className='max-h-[90dvh] w-[calc(100%_-_2rem)] overflow-y-auto'
        >
          <DialogTitle>Редактировать профиль</DialogTitle>
          <form noValidate className='grid gap-4' onSubmit={functions.onSubmit}>
            <div className='grid justify-items-center gap-2'>
              <ProfileAvatar size={88} url={state.previewUrl} />
              <p className='text-sm text-muted'>Предпросмотр аватара</p>
            </div>
            <FormInput
              required
              control={form.control}
              disabled={state.isPending}
              label='Имя'
              name='name'
            />
            <FormInput
              control={form.control}
              disabled={state.isPending}
              label='Ссылка на аватар'
              name='avatarUrl'
              placeholder='https://…'
              type='url'
            />
            <p className='text-sm text-muted'>Оставьте ссылку пустой, чтобы убрать аватар.</p>
            {form.formState.errors.root?.message && (
              <p className='text-sm text-danger' role='alert'>
                {form.formState.errors.root.message}
              </p>
            )}
            <Button
              aria-busy={state.isPending}
              disabled={state.isPending}
              type='submit'
              variant='default'
            >
              Сохранить
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
};
