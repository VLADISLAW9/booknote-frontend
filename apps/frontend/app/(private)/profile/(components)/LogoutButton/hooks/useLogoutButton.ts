import { clearLibrary } from '@/app/(private)/(helpers)/offlineLibrary';
import { useOffline } from '@/app/(private)/(hooks)';
import { usePostApiAuthLogoutMutation } from '@/generated/api';
import { ROUTES } from '@/src/utils/constants';

export const useLogoutButton = () => {
  const { pending } = useOffline();
  const logout = usePostApiAuthLogoutMutation({
    params: {
      networkMode: 'always',
      onSuccess: async () => {
        try {
          await clearLibrary();
        } finally {
          window.location.replace(ROUTES.AUTH);
        }
      }
    }
  });

  return {
    state: { hasPending: !!pending.length, isPending: logout.isPending, isError: logout.isError },
    functions: { logout: () => logout.mutate() }
  };
};
