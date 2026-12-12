'use client';

import { Button, Modal } from 'glisse';
import { EditIcon } from 'lucide-react';

import { FormInput } from '@/src/components/Field/FormInput';

import { useChangeProgressButton } from './hooks';

export interface ChangeProgressButtonProps {
  currentPage?: number;
  totalPages: number;
}

export const ChangeProgressButton = ({ totalPages, currentPage }: ChangeProgressButtonProps) => {
  const { features, functions, form, state } = useChangeProgressButton({ currentPage, totalPages });

  return (
    <>
      <Button icon={<EditIcon />} size='lg' onClick={features.changeProgressModal.open}>
        Изменить прогресс
      </Button>
      <Modal
        open={features.changeProgressModal.opened}
        size='lg'
        title='Изменить прогресс чтения'
        onOpenChange={(open) =>
          open ? features.changeProgressModal.open() : features.changeProgressModal.close()
        }
      >
        <form noValidate className='flex flex-col gap-5.5' onSubmit={functions.onSubmit}>
          <FormInput
            control={form.control}
            disabled={state.loading}
            label='Текущая страница'
            max={totalPages || undefined}
            min={0}
            name='currentPage'
            placeholder='Укажите текущую страницу'
            step={1}
            type='number'
          />
          {form.formState.errors.root?.message && (
            <p className='text-[0.85rem] text-danger' role='alert'>
              {form.formState.errors.root.message}
            </p>
          )}
          <Button className='mt-2.5 w-full' loading={state.loading} type='submit' variant='filled'>
            Сохранить
          </Button>
        </form>
      </Modal>
    </>
  );
};
