'use client';

import type { ComponentProps } from 'react';

import Link from 'next/link';

import { useOffline } from '../../(hooks)/useOffline';

type LibraryLinkProps = Omit<ComponentProps<typeof Link>, 'href'> & { href: string };

export const LibraryLink = ({ href, replace, ...props }: LibraryLinkProps) => {
  const { localNavigation, online } = useOffline();
  return (
    <Link
      {...props}
      href={href}
      prefetch={localNavigation || !online ? false : undefined}
      replace={replace}
      onNavigate={(event) => {
        if (localNavigation) {
          event.preventDefault();
          if (replace) window.history.replaceState(null, '', href);
          else window.history.pushState(null, '', href);
        } else if (!navigator.onLine) {
          event.preventDefault();
          if (replace) window.location.replace(href);
          else window.location.assign(href);
        }
      }}
    />
  );
};
