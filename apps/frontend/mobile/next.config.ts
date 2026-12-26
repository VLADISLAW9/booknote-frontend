import type { NextConfig } from 'next';

import process from 'node:process';

const api = new URL(process.env.BOOKNOTE_ORIGIN || 'http://localhost:8000');
const local = api.protocol === 'http:' && ['127.0.0.1', 'localhost'].includes(api.hostname);
if (
  (api.protocol !== 'https:' && (!local || process.env.BOOKNOTE_PREVIEW === '1')) ||
  api.pathname !== '/' ||
  api.search ||
  api.hash ||
  api.username ||
  api.password
) {
  throw new Error(
    'Set BOOKNOTE_ORIGIN to an HTTPS origin without a path. Only development builds accept HTTP on localhost.'
  );
}

const config: NextConfig = {
  output: 'export',
  images: { unoptimized: true },
  env: {
    NEXT_PUBLIC_API_URL: api.origin,
    NEXT_PUBLIC_BOOKNOTE_MOBILE: '1'
  }
};

export default config;
