import { useDisclosure } from '@siberiacancode/reactuse';
import { useRouter } from 'next/navigation';
import { useRef } from 'react';
import { toast } from 'sonner';

import { useDeleteApiBookByIdMutation } from '@/generated/api';
import { ROUTES } from '@/src/utils/constants';

interface UseBookActionsParams {
  bookId: string;
}

export const useBookActions = ({ bookId }: UseBookActionsParams) => {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialog = useDisclosure();
  const router = useRouter();
  const deletion = useDeleteApiBookByIdMutation();
  const isDeleting = deletion.isPending || !!deletion.data?.data.success;

  const onOpenChange = (open: boolean) => {
    if (isDeleting) return;
    deletion.reset();
    dialog.toggle(open);
  };

  const deleteBook = () => {
    deletion.mutate(
      { path: { id: bookId } },
      {
        onSuccess: (response) => {
          if (!response.data.success) return;
          toast.success('Книга удалена');
          router.replace(ROUTES.BOOKS);
          router.refresh();
        }
      }
    );
  };

  return {
    state: {
      open: dialog.opened,
      isDeleting,
      hasError: deletion.isError || (deletion.isSuccess && !deletion.data.data.success)
    },
    refs: { triggerRef },
    functions: { onOpenChange, deleteBook }
  };
};
