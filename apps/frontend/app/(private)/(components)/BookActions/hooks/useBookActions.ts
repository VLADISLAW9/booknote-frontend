import { useDisclosure } from '@siberiacancode/reactuse';
import { useMutation } from '@tanstack/react-query';
import { useRef } from 'react';
import { toast } from 'sonner';

import { useLibraryNavigation, useOffline } from '@/app/(private)/(hooks)';
import { deleteApiBookByIdMutationKey } from '@/generated/api';

interface UseBookActionsParams {
  bookId: string;
}

export const useBookActions = ({ bookId }: UseBookActionsParams) => {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialog = useDisclosure();
  const { data, save, pending, localNavigation } = useOffline();
  const { href } = useLibraryNavigation();
  const deletion = useMutation({
    mutationKey: [deleteApiBookByIdMutationKey, bookId],
    networkMode: 'always',
    mutationFn: async () => {
      const book =
        pending.findLast((change) => change.id === bookId)?.after ??
        data?.books.find((item) => item.id === bookId);
      if (!book) throw new Error('Книга не найдена');
      return save(book, null);
    },
    onSuccess: () => {
      toast.success('Книга удалена');
      if (localNavigation) window.history.replaceState(null, '', href);
    }
  });
  const isDeleting = deletion.isPending || deletion.isSuccess;

  const onOpenChange = (open: boolean) => {
    if (isDeleting) return;
    deletion.reset();
    dialog.toggle(open);
  };

  const deleteBook = () => {
    deletion.mutate();
  };

  return {
    state: {
      open: dialog.opened,
      isDeleting,
      hasError: deletion.isError
    },
    refs: { triggerRef },
    functions: { onOpenChange, deleteBook }
  };
};
