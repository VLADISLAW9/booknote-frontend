import { EllipsisIcon, PencilIcon, Trash2Icon } from 'lucide-react';

import { LibraryLink } from '@/app/(private)/(components)/LibraryLink/LibraryLink';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle
} from '@/src/components/ui/alert-dialog';
import { Button } from '@/src/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/src/components/ui/dropdown-menu';
import { ROUTES } from '@/src/utils/constants';

import { useBookActions } from './hooks';

interface BookActionsProps {
  bookId: string;
}

export const BookActions = ({ bookId }: BookActionsProps) => {
  const { state, refs, functions } = useBookActions({ bookId });

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            ref={refs.triggerRef}
            aria-label='Действия с книгой'
            className='pointer-events-auto'
            size='icon'
          >
            <EllipsisIcon aria-hidden='true' className='size-6' />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align='end'
          sideOffset={8}
          variant='liquid'
          onCloseAutoFocus={(event) => {
            if (state.open) event.preventDefault();
          }}
        >
          <DropdownMenuItem asChild>
            <LibraryLink href={ROUTES.BOOK_EDIT(bookId)}>
              <PencilIcon aria-hidden='true' className='size-4' />
              Редактировать
            </LibraryLink>
          </DropdownMenuItem>
          <DropdownMenuItem
            className='text-danger focus:text-danger'
            onSelect={() => functions.onOpenChange(true)}
          >
            <Trash2Icon aria-hidden='true' className='size-4' />
            Удалить
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <AlertDialog open={state.open} onOpenChange={functions.onOpenChange}>
        <AlertDialogContent
          className='w-[calc(100%_-_2rem)] max-w-sm'
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            refs.triggerRef.current?.focus();
          }}
        >
          <AlertDialogTitle>Удалить книгу?</AlertDialogTitle>
          <AlertDialogDescription>
            Книга и прогресс чтения будут удалены из библиотеки. Отменить это действие нельзя.
          </AlertDialogDescription>
          {state.hasError && (
            <p className='text-sm text-danger' role='alert'>
              Не удалось удалить книгу. Попробуйте ещё раз.
            </p>
          )}
          <div className='flex justify-end gap-2'>
            <AlertDialogCancel disabled={state.isDeleting}>Отмена</AlertDialogCancel>
            <Button
              aria-busy={state.isDeleting}
              disabled={state.isDeleting}
              variant='destructive'
              onClick={functions.deleteBook}
            >
              {state.isDeleting ? 'Удаление…' : 'Удалить'}
            </Button>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};
