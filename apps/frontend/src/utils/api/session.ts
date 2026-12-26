import { ResponseError } from '@siberiacancode/fetches';

import { postApiAuthRefresh } from '@/generated/api';

let refreshing: ReturnType<typeof postApiAuthRefresh> | undefined;

// Only share refreshes inside a single browser context, never between SSR requests.
export const refreshSession = () => {
  refreshing ??= postApiAuthRefresh({ config: { signal: AbortSignal.timeout(12_000) } }).finally(
    () => {
      refreshing = undefined;
    }
  );
  return refreshing;
};

export const withSession = async <T>(request: () => Promise<T>): Promise<T> => {
  try {
    return await request();
  } catch (error) {
    if (
      typeof window === 'undefined' ||
      !(error instanceof ResponseError) ||
      error.response.status !== 401
    )
      throw error;
    await refreshSession();
    return request();
  }
};
