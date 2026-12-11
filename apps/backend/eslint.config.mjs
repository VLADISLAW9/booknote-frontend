import { eslint } from '@siberiacancode/eslint';

export default eslint({
  ignores: ['dist/**', '.turbo/**', '.agents/**', '.codex/**'],
  typescript: true,
  markdown: false,
  rules: {
    'regexp/no-obscure-range': 'off'
  },
  languageOptions: {
    parserOptions: {
      experimentalDecorators: true,
      emitDecoratorMetadata: true
    }
  }
});
