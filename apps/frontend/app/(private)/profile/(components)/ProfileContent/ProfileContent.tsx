import { CalendarIcon, MailIcon } from 'lucide-react';

import type { PublicUserResponseDto } from '@/generated/api';

import { Card } from '@/src/components/ui/card';
import { MOBILE_BUILD } from '@/src/utils/constants';

import { DeleteAccountButton } from '../DeleteAccountButton/DeleteAccountButton';
import { EditProfileButton } from '../EditProfileButton/EditProfileButton';
import { InstallAppButton } from '../InstallAppButton/InstallAppButton';
import { LibraryBackup } from '../LibraryBackup/LibraryBackup';
import { LibraryStatistics } from '../LibraryStatistics/LibraryStatistics';
import { LogoutButton } from '../LogoutButton/LogoutButton';
import { ProfileAvatar } from '../ProfileAvatar/ProfileAvatar';

interface ProfileContentProps {
  user?: PublicUserResponseDto;
}

export const ProfileContent = ({ user }: ProfileContentProps) => {
  if (!user) {
    return (
      <div className='grid gap-6'>
        <h1>Профиль</h1>
        <LibraryStatistics />
        <LibraryBackup />
      </div>
    );
  }
  const joinedAt = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'long', timeZone: 'UTC' }).format(
    new Date(user.createdAt)
  );

  return (
    <div className='grid gap-6'>
      <header className='grid justify-items-center gap-3 text-center'>
        <ProfileAvatar size={136} url={user.avatarUrl} />
        <h1 className='max-w-full wrap-anywhere'>{user.name}</h1>
        <EditProfileButton user={user} />
      </header>

      <LibraryStatistics />

      <div className='grid gap-4 min-[481px]:grid-cols-2'>
        <Card className='grid min-w-0 gap-2 rounded-3xl p-4.5 sm:p-6' tint='#dceaf8'>
          <MailIcon aria-hidden='true' />
          <h2 className='text-base text-muted'>Электронная почта</h2>
          <p className='font-semibold wrap-anywhere'>{user.email}</p>
        </Card>
        <Card className='grid gap-2 rounded-3xl p-4.5 sm:p-6' tint='#f8e3cc'>
          <CalendarIcon aria-hidden='true' />
          <h2 className='text-base text-muted'>Дата регистрации</h2>
          <p className='font-semibold'>
            <time dateTime={user.createdAt}>{joinedAt}</time>
          </p>
        </Card>
      </div>

      <LibraryBackup />

      <section aria-labelledby='account-settings-heading' className='grid gap-3'>
        <h2 className='text-base' id='account-settings-heading'>
          Аккаунт
        </h2>
        <div className='divide-y divide-current/10 overflow-hidden rounded-3xl border border-current/10 bg-white/30'>
          {!MOBILE_BUILD && <InstallAppButton />}
          <LogoutButton />
          <DeleteAccountButton />
        </div>
      </section>
    </div>
  );
};
