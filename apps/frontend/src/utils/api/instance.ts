import fetches from '@siberiacancode/fetches';

import { requestInterceptor } from './interceptors';

export const instance = fetches.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000',
  headers: {
    'Content-Type': 'application/json'
  }
});

instance.interceptors.request.use(requestInterceptor);
