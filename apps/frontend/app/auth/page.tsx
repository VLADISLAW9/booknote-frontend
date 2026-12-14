import Image from 'next/image';

import { Button } from '@/src/components/ui/button';

import { AuthTabs } from './AuthTabs';

const GOOGLE_ERRORS = new Map([
  ['unavailable', 'Вход через Google пока недоступен.'],
  ['email-in-use', 'Этот email уже используется в Booknote. Войдите с паролем.'],
  ['failed', 'Не удалось войти через Google. Попробуйте ещё раз.']
]);

interface AuthPageProps {
  searchParams: Promise<{ google?: string | string[] }>;
}

const AuthPage = async ({ searchParams }: AuthPageProps) => {
  const params = await searchParams;
  const googleError = typeof params.google === 'string' ? GOOGLE_ERRORS.get(params.google) : null;
  const googleLoginUrl = new URL(
    '/api/auth/google',
    // eslint-disable-next-line node/prefer-global/process -- Next.js inlines this value for the standalone image.
    process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'
  ).href;

  return (
    <div className='grid gap-6'>
      <AuthTabs />

      <Button
        asChild
        className='gap-2.5 border border-[#747775] bg-white text-[#1f1f1f] hover:bg-[#f2f2f2] focus-visible:ring-[#4285f4]'
        size='lg'
        variant='default'
      >
        <a href={googleLoginUrl}>
          <Image alt='' height={20} src='/google-g.svg' width={20} />
          Войти через Google
        </a>
      </Button>
      {googleError && (
        <p className='text-center text-sm text-destructive' role='alert'>
          {googleError}
        </p>
      )}
    </div>
  );
};

export default AuthPage;
