'use client';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/src/components/ui/tabs';

import { LoginForm, SignupForm } from './(components)';

const AUTH_MODES = [
  { label: 'Войти', value: 'login' },
  { label: 'Регистрация', value: 'signup' }
];

export const AuthTabs = () => (
  <Tabs className='grid gap-8' defaultValue='login'>
    <TabsList aria-label='Вход или регистрация' className='grid w-full grid-cols-2'>
      {AUTH_MODES.map((mode) => (
        <TabsTrigger key={mode.value} value={mode.value}>
          {mode.label}
        </TabsTrigger>
      ))}
    </TabsList>
    <TabsContent value='login'>
      <LoginForm />
    </TabsContent>
    <TabsContent value='signup'>
      <SignupForm />
    </TabsContent>
  </Tabs>
);
