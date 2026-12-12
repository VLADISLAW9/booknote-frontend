import z from 'zod';

import { READING_STATUSES } from '../../../(constants)';

export const booksFormSchema = z
  .object({
    title: z.string().trim().min(1, 'Обязательное поле'),
    author: z.string().trim().min(1, 'Обязательное поле'),
    genre: z.string().trim().min(1, 'Обязательное поле'),
    totalPages: z
      .number({ error: 'Введите число' })
      .int('Введите целое число')
      .min(1, 'Количество страниц должно быть больше 0'),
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
  .refine((data) => data.currentPage <= data.totalPages, {
    path: ['currentPage'],
    message: 'Текущая страница превышает количество страниц'
  });

export type BooksFormValues = z.infer<typeof booksFormSchema>;
