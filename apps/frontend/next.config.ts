import type { NextConfig } from 'next';

import { resolve } from 'node:path';
import process from 'node:process';

const nextConfig: NextConfig = {
  ...(process.env.BOOKNOTE_STANDALONE === '1' && {
    output: 'standalone',
    outputFileTracingRoot: resolve(__dirname, '../..')
  }),
  async headers() {
    return [
      {
        source: '/sw.js',
        headers: [{ key: 'Cache-Control', value: 'no-cache' }]
      }
    ];
  },
  async rewrites() {
    return [{ source: '/api/:path*', destination: 'http://backend:8000/api/:path*' }];
  }
};

export default nextConfig;
