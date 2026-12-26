import { copyFileSync } from 'node:fs';

for (const name of [
  'tarot-back.svg',
  'book-cover.svg',
  'google-g.svg',
  'booknote-180.png',
  'booknote-192.png'
]) {
  copyFileSync(`public/${name}`, `mobile/out/${name}`);
}
