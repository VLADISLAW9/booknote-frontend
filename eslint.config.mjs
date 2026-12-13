import { eslint } from '@siberiacancode/eslint';

export default eslint({
  ignores: ['**/.agents/**', '**/.codex/**', '**/.turbo/**'],
  typescript: true
}).append(
  {
    files: ['apps/backend/**/*.ts'],
    languageOptions: {
      parserOptions: {
        experimentalDecorators: true,
        emitDecoratorMetadata: true
      }
    }
  },
  {
    files: ['apps/frontend/src/utils/api/instance.ts'],
    rules: { 'node/prefer-global/process': ['error', 'always'] }
  }
);
