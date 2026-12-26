import { App } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { Network } from '@capacitor/network';
import { ResponseError } from '@siberiacancode/fetches';
import { useMount } from '@siberiacancode/reactuse';
import { onlineManager, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import type { Change } from '@/app/(private)/(helpers)/offlineLibrary';

import { readLibrary } from '@/app/(private)/(helpers)/offlineLibrary';
import { libraryQuery } from '@/app/(private)/books/(helpers)';
import { ROUTES } from '@/src/utils/constants';

export const useMobileApp = () => {
  const client = useQueryClient();
  const [state, setState] = useState<'auth' | 'loading' | 'waiting' | Change[]>('loading');

  useMount(() => {
    const start = async () => {
      if (window.location.pathname === ROUTES.AUTH) {
        setState('auth');
        return;
      }

      // Never show a previous account's snapshot during a new sign-in.
      const signedIn = new URLSearchParams(window.location.search).has('signedIn');
      const stored = !signedIn && (await readLibrary().catch(() => undefined));
      if (!stored && !signedIn) {
        setState('auth');
        return;
      }
      onlineManager.setOnline(navigator.onLine);
      if (stored) {
        const { books, userId } = stored;
        client.setQueryData(libraryQuery.queryKey, { books, userId }, { updatedAt: 0 });
      } else {
        if (!navigator.onLine) setState('waiting');
        try {
          await client.fetchQuery({
            ...libraryQuery,
            retry: (_, error) => {
              if (error instanceof ResponseError && error.response.status === 401) return false;
              setState('waiting');
              return true;
            },
            retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 15_000)
          });
        } catch {
          setState('auth');
          return;
        }
      }
      window.history.replaceState(null, '', ROUTES.BOOKS);
      setState(stored ? stored.pending : []);
    };
    void start();
  });

  useMount(() => {
    if (!Capacitor.isNativePlatform()) return;
    const reportNetwork = ({ connected }: { connected: boolean }) => {
      onlineManager.setOnline(connected);
      window.dispatchEvent(new Event(connected ? 'online' : 'offline'));
    };
    const listeners = [
      App.addListener('appStateChange', ({ isActive }) => {
        if (!isActive) return;
        void Network.getStatus().then((status) => {
          reportNetwork(status);
          if (status.connected)
            void client.refetchQueries(
              { queryKey: libraryQuery.queryKey, type: 'active' },
              { cancelRefetch: false }
            );
        });
      }),
      Network.addListener('networkStatusChange', reportNetwork)
    ];
    if (Capacitor.getPlatform() === 'android') {
      listeners.push(
        App.addListener('backButton', ({ canGoBack }) => {
          if (
            document.querySelector(
              '[role="dialog"],[role="alertdialog"],[role="menu"],[role="listbox"]'
            )
          ) {
            document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
          } else if (canGoBack && window.location.pathname !== ROUTES.BOOKS) {
            window.history.back();
          } else {
            void App.minimizeApp();
          }
        })
      );
    }
    return () => {
      for (const listener of listeners) void listener.then((handle) => handle.remove());
    };
  });

  return state;
};
