import { ResponseError } from '@siberiacancode/fetches';
import { Glass } from 'glisse';
import { CalendarIcon, MailIcon } from 'lucide-react';
import { redirect } from 'next/navigation';

import { getApiAuthMe, getApiBooks } from '@/generated/api';
import { ROUTES } from '@/src/utils/constants';

import { DeleteAccountButton } from './DeleteAccountButton';
import { EditProfileButton } from './EditProfileButton';
import { LibraryBackup } from './LibraryBackup';
import { LogoutButton } from './LogoutButton';
import { ProfileAvatar } from './ProfileAvatar';

export const dynamic = 'force-dynamic';

const ProfilePage = async () => {
  const [response, booksResponse] = await Promise.all([
    getApiAuthMe().catch((error: unknown) => {
      if (error instanceof ResponseError && error.response.status === 401) redirect(ROUTES.AUTH);
      throw error;
    }),
    getApiBooks().catch(() => null)
  ]);

  if (!response.data.success) {
    throw new Error('Не удалось загрузить профиль');
  }

  const user = response.data.data;
  const joinedAt = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'long', timeZone: 'UTC' }).format(
    new Date(user.createdAt)
  );

  const books = booksResponse?.data.success ? booksResponse.data.data : null;
  const statistics = books && [
    { label: 'Всего книг', count: books.length },
    {
      label: 'Прочитано',
      count: books.filter((book) => book.readingStatus === 'Прочитано').length
    },
    { label: 'Читаю', count: books.filter((book) => book.readingStatus === 'Читаю').length },
    {
      label: 'В планах',
      count: books.filter((book) => book.readingStatus === 'Не прочитано').length
    }
  ];

  return (
    <div className='grid gap-6'>
      <header className='grid justify-items-center gap-3 text-center'>
        <ProfileAvatar size={136} url={user.avatarUrl} />
        <h1 className='max-w-full wrap-anywhere'>{user.name}</h1>
        <EditProfileButton user={user} />
      </header>

      <Glass className='grid gap-4 rounded-3xl p-4.5 sm:p-6' variant='regular'>
        <h2>Статистика библиотеки</h2>
        {statistics ? (
          <dl className='grid grid-cols-2 gap-4 min-[481px]:grid-cols-4'>
            {statistics.map((statistic) => (
              <div key={statistic.label} className='grid gap-1 border-t border-current/15 pt-3'>
                <dt className='text-sm text-muted'>{statistic.label}</dt>
                <dd className='text-2xl font-semibold tabular-nums'>{statistic.count}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className='text-sm text-muted' role='status'>
            Не удалось загрузить статистику библиотеки.
          </p>
        )}
      </Glass>

      <div className='grid gap-4 min-[481px]:grid-cols-2'>
        <Glass
          className='grid min-w-0 gap-2 rounded-3xl p-4.5 sm:p-6'
          tint='#dceaf8'
          variant='regular'
        >
          <MailIcon aria-hidden='true' />
          <h2 className='text-base text-muted'>Электронная почта</h2>
          <p className='font-semibold wrap-anywhere'>{user.email}</p>
        </Glass>
        <Glass className='grid gap-2 rounded-3xl p-4.5 sm:p-6' tint='#f8e3cc' variant='regular'>
          <CalendarIcon aria-hidden='true' />
          <h2 className='text-base text-muted'>Дата регистрации</h2>
          <p className='font-semibold'>
            <time dateTime={user.createdAt}>{joinedAt}</time>
          </p>
        </Glass>
      </div>

      <LibraryBackup />

      <section aria-labelledby='account-settings-heading' className='grid gap-3'>
        <h2 className='text-base' id='account-settings-heading'>
          Аккаунт
        </h2>
        <div className='divide-y divide-current/10 overflow-hidden rounded-3xl border border-current/10 bg-white/30'>
          <LogoutButton />
          <DeleteAccountButton />
        </div>
      </section>
    </div>
  );
};

export default ProfilePage;
