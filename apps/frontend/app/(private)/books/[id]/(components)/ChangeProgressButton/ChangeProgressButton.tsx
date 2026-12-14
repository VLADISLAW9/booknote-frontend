'use client';

import { FormInput } from '@/src/components/Field/FormInput';
import { Button } from '@/src/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/src/components/ui/dialog';

import { useChangeProgressButton } from './hooks';

export interface ChangeProgressButtonProps {
  currentPage?: number;
  totalPages: number;
}

export const ChangeProgressButton = ({ totalPages, currentPage }: ChangeProgressButtonProps) => {
  const { features, functions, form, state } = useChangeProgressButton({ currentPage, totalPages });

  return (
    <>
      <Button className='text-base' onClick={features.changeProgressModal.open}>
        Обновить
      </Button>
      <Dialog
        open={features.changeProgressModal.opened}
        onOpenChange={(open) =>
          open ? features.changeProgressModal.open() : features.changeProgressModal.close()
        }
      >
        <DialogContent
          aria-describedby={undefined}
          className='max-h-[90dvh] w-[calc(100%_-_2rem)] overflow-y-auto'
        >
          <DialogTitle>Изменить прогресс чтения</DialogTitle>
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
            <Button
              aria-busy={state.loading}
              className='mt-2.5 w-full'
              disabled={state.loading}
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
