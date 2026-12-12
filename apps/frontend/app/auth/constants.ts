import z from 'zod';

export const loginFormSchema = z.object({
  email: z.string().trim().pipe(z.email('Некорректная почта')),
  password: z.string().min(8, 'Пароль должен содержать минимум 8 символов')
});

export const signupFormSchema = loginFormSchema
  .extend({
    name: z.string().trim().min(2, 'Имя должно содержать минимум 2 символа'),
    confirmPassword: z.string().min(1, 'Подтвердите пароль')
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Пароли не совпадают',
    path: ['confirmPassword']
  });

export type LoginFormValues = z.infer<typeof loginFormSchema>;
export type SignupFormValues = z.infer<typeof signupFormSchema>;
