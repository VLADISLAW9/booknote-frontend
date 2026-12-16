import { z } from 'zod';

export const BACKUP_VERSION = 1;
export const MAX_FILE_SIZE = 5 * 1024 * 1024;
const optionalBackupText = z.string().nullish();
const optionalBackupPageCount = z.number().int().nonnegative().nullish();
export const libraryBackupSchema = z.object({
  version: z.literal(BACKUP_VERSION),
  books: z.array(
    z.object({
      title: z.string().trim().min(1),
      author: z.string().trim().min(1),
      genre: optionalBackupText,
      totalPages: optionalBackupPageCount,
      currentPage: optionalBackupPageCount,
      readingStatus: z.preprocess(
        (value) => (typeof value === 'string' ? value.trim() || undefined : (value ?? undefined)),
        z.enum(['Не прочитано', 'Прочитано', 'Читаю']).optional()
      ),
      cover: optionalBackupText,
      isbn: optionalBackupText,
      publisher: optionalBackupText,
      publishedYear: optionalBackupText,
      annotation: optionalBackupText,
      startedAt: optionalBackupText,
      finishedAt: optionalBackupText
    })
  )
});
