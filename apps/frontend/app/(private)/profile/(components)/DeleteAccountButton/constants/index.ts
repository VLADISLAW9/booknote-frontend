import { z } from 'zod';

export const deleteAccountSchema = z.object({
  email: z.string().trim().pipe(z.email('Введите email аккаунта')),
  password: z.string().min(8, 'Введите текущий пароль')
});

export type DeleteAccountValues = z.infer<typeof deleteAccountSchema>;
