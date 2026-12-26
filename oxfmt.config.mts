import { oxfmt } from '@siberiacancode/oxfmt';

export default {
  ...oxfmt,
  ignorePatterns: [
    '**/.agents/**',
    '**/.codex/**',
    '**/node_modules/**',
    '**/.next/**',
    '**/.turbo/**',
    '**/dist/**',
    '**/next-env.d.ts',
    'apps/frontend/mobile/out/**',
    'apps/frontend/android/**',
    'apps/frontend/ios/**',
    'apps/frontend/generated/api/**'
  ]
};
