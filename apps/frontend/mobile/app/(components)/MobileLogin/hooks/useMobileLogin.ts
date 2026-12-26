import { App } from '@capacitor/app';
import { Browser } from '@capacitor/browser';
import { ResponseError } from '@siberiacancode/fetches';
import { useMount } from '@siberiacancode/reactuse';
import { useRef, useState } from 'react';

import { activateLibrary } from '@/app/(private)/(helpers)/offlineLibrary';
import { GOOGLE_ERRORS } from '@/app/auth/(constants)';
import { postApiAuthGoogleMobile } from '@/generated/api';
import { MOBILE_SIGNED_IN } from '@/src/utils/constants';

const encode = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replace(/=+$/, '');

export const useMobileLogin = () => {
  const attemptRef = useRef<{ verifier: string; challenge: string } | null>(null);
  const [error, setError] = useState<string>();
  const [submitting, setSubmitting] = useState(false);

  useMount(() => {
    const listener = App.addListener('appUrlOpen', async ({ url }) => {
      const current = attemptRef.current;
      if (!current || !url.startsWith('io.github.vladislaw9.booknote://auth/google?')) return;
      const params = new URL(url).searchParams;
      if (params.get('state') !== current.challenge) return;
      attemptRef.current = null;
      await Browser.close().catch(() => undefined);
      const ticket = params.get('ticket');
      if (!ticket) {
        setError(GOOGLE_ERRORS.get(params.get('error') ?? 'failed'));
        return;
      }
      setSubmitting(true);
      try {
        const response = await postApiAuthGoogleMobile({
          body: { ticket, verifier: current.verifier }
        });
        if (!response.data.success) throw new Error('Sign-in failed');
        await activateLibrary(response.data.data.user.id).catch(() => undefined);
        window.location.replace(MOBILE_SIGNED_IN);
      } catch (reason) {
        const conflict = reason instanceof ResponseError && reason.response.status === 409;
        setError(GOOGLE_ERRORS.get(conflict ? 'email-in-use' : 'failed'));
        setSubmitting(false);
      }
    });
    return () => {
      void listener.then((handle) => handle.remove());
    };
  });

  const login = async () => {
    if (!navigator.onLine) {
      setError('Для входа нужен интернет.');
      return;
    }
    setError(undefined);
    try {
      const verifier = encode(crypto.getRandomValues(new Uint8Array(32)));
      const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
      const challenge = encode(new Uint8Array(digest));
      attemptRef.current = { verifier, challenge };
      // eslint-disable-next-line node/prefer-global/process -- The mobile export embeds the configured API origin.
      const url = new URL('/api/auth/google', process.env.NEXT_PUBLIC_API_URL);
      url.searchParams.set('mobile', challenge);
      await Browser.open({ url: url.href });
    } catch {
      attemptRef.current = null;
      setError(GOOGLE_ERRORS.get('unavailable'));
    }
  };

  return { state: { error, submitting }, functions: { login } };
};
