'use client';

import { SegmentedControl } from 'glisse';
import { useState } from 'react';

import { LoginForm, SignupForm } from './(components)';

const AUTH_MODES = [
  { label: 'Войти', value: 'login' },
  { label: 'Регистрация', value: 'signup' }
];

const AuthPage = () => {
  const [mode, setMode] = useState('login');

  return (
    <section className='grid gap-8'>
      <div className='@container'>
        <SegmentedControl
          aria-label='Вход или регистрация'
          className='w-full [--lg-tab-width:50cqw]!'
          items={AUTH_MODES}
          size='lg'
          value={mode}
          onValueChange={setMode}
        />
      </div>
      {mode === 'login' ? <LoginForm /> : <SignupForm />}
    </section>
  );
};

export default AuthPage;
