import { ResponseError } from '@siberiacancode/fetches';
import { redirect } from 'next/navigation';

import { getApiAuthMe } from '@/generated/api';
import { ROUTES } from '@/src/utils/constants';

import { ProfileContent } from './(components)';

export const dynamic = 'force-dynamic';

const ProfilePage = async () => {
  const response = await getApiAuthMe().catch((error: unknown) => {
    if (error instanceof ResponseError && error.response.status === 401) redirect(ROUTES.AUTH);
    throw error;
  });

  if (!response.data.success) {
    throw new Error('Не удалось загрузить профиль');
  }

  return <ProfileContent user={response.data.data} />;
};

export default ProfilePage;
