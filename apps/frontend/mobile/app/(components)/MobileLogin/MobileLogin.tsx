import { AuthFrame, AuthPanel } from '@/app/auth/(components)';

import { useMobileLogin } from './hooks';

export const MobileLogin = () => {
  const { state, functions } = useMobileLogin();
  return (
    <AuthFrame>
      <AuthPanel
        googleError={state.error}
        submitting={state.submitting}
        onGoogleLogin={functions.login}
      />
    </AuthFrame>
  );
};
