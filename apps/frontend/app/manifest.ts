import type { MetadataRoute } from 'next';

import { ROUTES } from '@/src/utils/constants';

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'Booknote',
    short_name: 'Booknote',
    description: 'Личная библиотека и прогресс чтения',
    lang: 'ru',
    start_url: ROUTES.BOOKS,
    scope: '/',
    display: 'standalone',
    background_color: '#eaf3ed',
    theme_color: '#eaf3ed',
    icons: [
      { src: '/booknote-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/booknote-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/booknote-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
    ]
  };
}
