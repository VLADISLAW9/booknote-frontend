import { z } from 'zod';

export const avatarUrlSchema = z.url({ protocol: /^https?$/i }).refine((value) => {
  if (!URL.canParse(value)) return false;
  const url = new URL(value);
  return !url.username && !url.password;
});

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
