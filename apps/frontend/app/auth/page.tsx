import { AuthPanel } from './(components)';
import { GOOGLE_ERRORS } from './(constants)';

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

  return <AuthPanel googleError={googleError} googleUrl={googleLoginUrl} />;
};

export default AuthPage;
