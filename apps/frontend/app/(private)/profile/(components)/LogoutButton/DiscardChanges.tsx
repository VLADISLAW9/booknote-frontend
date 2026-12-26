import type { ReactNode } from 'react';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger
} from '@/src/components/ui/alert-dialog';

interface DiscardChangesProps {
  children: ReactNode;
  description: string;
  title: string;
  onConfirm: () => void;
}

export const DiscardChanges = ({
  children,
  description,
  title,
  onConfirm
}: DiscardChangesProps) => (
  <AlertDialog>
    <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>
    <AlertDialogContent className='w-[calc(100%_-_2rem)] max-w-sm'>
      <AlertDialogTitle>{title}</AlertDialogTitle>
      <AlertDialogDescription>{description}</AlertDialogDescription>
      <div className='flex justify-end gap-2'>
        <AlertDialogCancel>Отмена</AlertDialogCancel>
        <AlertDialogAction onClick={onConfirm}>Продолжить</AlertDialogAction>
      </div>
    </AlertDialogContent>
  </AlertDialog>
);
