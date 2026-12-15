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

export const AUTH_MODES = [
  { label: 'Войти', value: 'login' },
  { label: 'Регистрация', value: 'signup' }
];

export const GOOGLE_ERRORS = new Map([
  ['unavailable', 'Вход через Google пока недоступен.'],
  ['email-in-use', 'Этот email уже используется в Booknote. Войдите с паролем.'],
  ['failed', 'Не удалось войти через Google. Попробуйте ещё раз.']
]);
