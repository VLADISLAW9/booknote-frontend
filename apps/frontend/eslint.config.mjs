import { eslint } from '@siberiacancode/eslint';

export default eslint({
  ignores: [
    'generated/api/**',
    '**/.next/**',
    'mobile/out/**',
    'android/**',
    'ios/**',
    '.turbo/**',
    '.agents/**',
    '.codex/**',
    'next-env.d.ts'
  ],
  typescript: true,
  react: true,
  nextjs: true
}).append({
  files: ['src/utils/api/instance.ts'],
  rules: { 'node/prefer-global/process': ['error', 'always'] }
});
