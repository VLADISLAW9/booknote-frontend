import { eslint } from '@siberiacancode/eslint';

export default eslint({
  ignores: [
    'generated/api/**',
    '.next/**',
    '.turbo/**',
    '.agents/**',
    '.codex/**',
    'next-env.d.ts'
  ],
  typescript: true,
  react: true,
  nextjs: true
});
