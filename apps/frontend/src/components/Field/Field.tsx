import type { ReactNode } from 'react';

interface FieldProps {
  children: ReactNode;
  error?: string;
  id: string;
  label: string;
}

export const Field = ({ children, error, id, label }: FieldProps) => (
  <div className='field'>
    <label htmlFor={id}>{label}</label>
    {children}
    {error && (
      <p className='field-error' id={`${id}-error`} role='alert'>
        {error}
      </p>
    )}
  </div>
);
