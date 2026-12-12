import type { ReactNode } from 'react';

interface FieldProps {
  children: ReactNode;
  error?: string;
  id: string;
  label: string;
}

export const Field = ({ children, error, id, label }: FieldProps) => (
  <div className='flex min-w-0 flex-col gap-2 [&_label]:text-[0.9rem] [&_label]:font-semibold [&_[aria-invalid=true]]:outline-2 [&_[aria-invalid=true]]:outline-offset-2 [&_[aria-invalid=true]]:outline-danger'>
    <label htmlFor={id}>{label}</label>
    {children}
    {error && (
      <p className='text-[0.85rem] text-danger' id={`${id}-error`} role='alert'>
        {error}
      </p>
    )}
  </div>
);
