import { usePostApiAuthLogoutMutation } from '@/generated/api';
import { ROUTES } from '@/src/utils/constants';

export const useLogoutButton = () => {
  const logout = usePostApiAuthLogoutMutation({
    params: {
      onSuccess: () => window.location.replace(ROUTES.AUTH)
    }
  });

  return {
    state: { isPending: logout.isPending, isError: logout.isError },
    functions: { logout: () => logout.mutate() }
  };
};
