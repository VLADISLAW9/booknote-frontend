import z from 'zod';

import { READING_STATUSES } from '../../../(constants)';

export const booksFormSchema = z
  .object({
    title: z.string().trim().min(1, 'Обязательное поле'),
    author: z.string().trim().min(1, 'Обязательное поле'),
    genre: z.string().trim(),
    totalPages: z.union([
      z.number().int('Введите целое число').min(0, 'Количество страниц не может быть меньше 0'),
      z.nan().transform(() => 0)
    ]),
    currentPage: z
      .number({ error: 'Введите число' })
      .int('Введите целое число')
      .min(0, 'Текущая страница не может быть меньше 0'),
    readingStatus: z.enum(READING_STATUSES),
    cover: z.string(),
    annotation: z.string(),
    startedAt: z.string(),
    finishedAt: z.string()
  })
  .refine((data) => data.totalPages === 0 || data.currentPage <= data.totalPages, {
    path: ['currentPage'],
    message: 'Текущая страница превышает количество страниц'
  });

export type BooksFormValues = z.infer<typeof booksFormSchema>;

export const READING_STATUS_OPTIONS = READING_STATUSES.map((value) => ({
  label: value === 'Не прочитано' ? 'Хочу прочитать' : value,
  value
}));
