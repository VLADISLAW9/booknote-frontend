import { z } from 'zod';

import { isImageUrl } from '@/src/utils/helpers';

export const avatarUrlSchema = z.string().refine(isImageUrl);

export const profileFormSchema = z.object({
  name: z.string().trim().min(1, 'Введите имя').max(100, 'Максимум 100 символов'),
  avatarUrl: z
    .string()
    .trim()
    .max(2048, 'Ссылка слишком длинная')
    .pipe(
      z.union([z.literal(''), avatarUrlSchema], {
        error: 'Введите ссылку с HTTP или HTTPS'
      })
    )
});

export type ProfileFormValues = z.infer<typeof profileFormSchema>;
