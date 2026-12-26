'use client';

import { FormInput } from '@/src/components/Field/FormInput';
import { Button } from '@/src/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/src/components/ui/dialog';

import type { UseChangeProgressButtonParams } from './hooks';

import { useChangeProgressButton } from './hooks';

export const ChangeProgressButton = ({ book }: UseChangeProgressButtonParams) => {
  const { totalPages } = book;
  const { features, functions, form, state } = useChangeProgressButton({ book });

  return (
    <>
      <Button
        aria-busy={state.loading}
        className='w-full text-base'
        disabled={state.loading}
        onClick={functions.openDialog}
      >
        {state.loading ? 'Сохраняем…' : 'Обновить прогресс'}
      </Button>
      <Dialog
        open={features.changeProgressModal.opened}
        onOpenChange={(open) =>
          open ? functions.openDialog() : features.changeProgressModal.close()
        }
      >
        <DialogContent
          aria-describedby={undefined}
          className='max-h-[90dvh] w-[calc(100%_-_2rem)] max-w-sm grid-cols-1 overflow-y-auto'
        >
          <DialogTitle className='pr-6'>Прогресс чтения</DialogTitle>
          <p className='-mt-2 truncate text-sm text-muted'>{book.title}</p>
          <form noValidate className='flex flex-col gap-4' onSubmit={functions.onSubmit}>
            <FormInput
              className='text-center text-2xl font-semibold tabular-nums md:text-2xl [&::-webkit-inner-spin-button]:appearance-none'
              control={form.control}
              disabled={state.loading}
              inputMode='numeric'
              label='Текущая страница'
              max={totalPages || undefined}
              min={0}
              name='currentPage'
              placeholder='Укажите текущую страницу'
              step={1}
              type='number'
              onFocus={(event) => event.currentTarget.select()}
            />
            <div className='grid gap-1'>
              {totalPages > 0 && (
                <input
                  style={{
                    backgroundImage: `linear-gradient(to right, var(--primary) ${(state.page / totalPages) * 100}%, var(--secondary) 0)`
                  }}
                  aria-label='Выбрать страницу'
                  className='reading-slider h-11 w-full cursor-pointer appearance-none bg-transparent accent-primary'
                  disabled={state.loading}
                  max={totalPages}
                  min={0}
                  type='range'
                  value={state.page}
                  onChange={(event) => functions.changePage(event.currentTarget.valueAsNumber)}
                />
              )}
              <div className='flex flex-wrap justify-between gap-1 text-sm text-muted tabular-nums'>
                <span>
                  Было {book.currentPage}
                  {totalPages > 0 && ` из ${totalPages}`}
                </span>
                {state.delta !== 0 && (
                  <span className='font-semibold text-primary'>
                    {state.delta > 0 && '+'}
                    {state.delta} стр.
                  </span>
                )}
              </div>
            </div>
            <Button
              aria-busy={state.loading}
              className='w-full motion-reduce:active:scale-100'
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
