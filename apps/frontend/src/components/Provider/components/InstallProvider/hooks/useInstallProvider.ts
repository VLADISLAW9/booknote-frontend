import { useMount, useWindowEvent } from '@siberiacancode/reactuse';
import { useState } from 'react';

interface InstallPrompt extends Event {
  prompt: () => Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

declare global {
  interface WindowEventMap {
    appinstalled: Event;
    beforeinstallprompt: InstallPrompt;
  }
}

export const useInstallProvider = () => {
  const [prompt, setPrompt] = useState<InstallPrompt>();
  const [installed, setInstalled] = useState(false);

  useMount(() => {
    // eslint-disable-next-line node/prefer-global/process -- Next.js replaces process.env.NODE_ENV at build time.
    if (process.env.NODE_ENV === 'production' && 'serviceWorker' in navigator) {
      // eslint-disable-next-line node/prefer-global/process -- Next.js embeds the offline build version.
      const version = process.env.NEXT_PUBLIC_OFFLINE_VERSION;
      navigator.serviceWorker.register(`/sw.js?v=${version}`).catch((error: unknown) => {
        console.error('Booknote service worker registration failed', error);
      });
    }

    if ('standalone' in navigator && navigator.standalone === true) setInstalled(true);
  });

  useWindowEvent('beforeinstallprompt', (event) => {
    event.preventDefault();
    setPrompt(event);
  });

  useWindowEvent('appinstalled', () => {
    setInstalled(true);
    setPrompt(undefined);
  });

  const install = async () => {
    if (!prompt) return false;
    setPrompt(undefined);
    try {
      const result = await prompt.prompt();
      if (result.outcome === 'accepted') setInstalled(true);
      return true;
    } catch {
      return false;
    }
  };

  return { state: { installed }, functions: { install } };
};
