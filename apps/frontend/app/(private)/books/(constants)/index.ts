import type { ReadingStatus } from '@/generated/api';

export const READING_STATUSES = [
  'Читаю',
  'Не прочитано',
  'Прочитано'
] as const satisfies readonly ReadingStatus[];
