import { eslint } from '@siberiacancode/eslint';

export default eslint({
  ignores: ['**/.agents/**', '**/.codex/**', '**/.turbo/**'],
  typescript: true
});
