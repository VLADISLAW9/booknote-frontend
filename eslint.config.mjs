import { eslint } from '@siberiacancode/eslint';

export default eslint({
  ignores: ['**/.agents/**', '**/.codex/**', '**/.turbo/**'],
  typescript: true
}).append({
  files: ['apps/frontend/src/utils/api/instance.ts'],
  rules: { 'node/prefer-global/process': ['error', 'always'] }
});
