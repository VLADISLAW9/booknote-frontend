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
    'apps/frontend/generated/api/**'
  ]
};
