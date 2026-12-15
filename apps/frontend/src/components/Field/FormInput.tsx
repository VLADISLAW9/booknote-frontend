'use client';

import type { ComponentProps, ReactNode } from 'react';
import type { Control, FieldPath, FieldValues } from 'react-hook-form';

import { useBoolean } from '@siberiacancode/reactuse';
import { EyeIcon, EyeOffIcon, XIcon } from 'lucide-react';
import { useId } from 'react';
import { useController } from 'react-hook-form';

import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import { cn } from '@/src/lib/utils';

import { Field } from './Field';

interface FormInputProps<T extends FieldValues> extends Omit<
  ComponentProps<typeof Input>,
  'defaultValue' | 'name' | 'onValueChange' | 'value'
> {
  clearable?: boolean;
  control: Control<T>;
  icon?: ReactNode;
  label: string;
  name: FieldPath<T>;
}

export const FormInput = <T extends FieldValues>({
  clearable,
  control,
  icon,
  label,
  name,
  type,
  ...props
}: FormInputProps<T>) => {
  const id = useId();
  const [passwordVisible, togglePassword] = useBoolean();
  const { field, fieldState } = useController({ control, name });
  const value = String(Number.isNaN(field.value) ? '' : (field.value ?? ''));
  const canClear = clearable && Boolean(value) && type !== 'password';

  return (
    <Field error={fieldState.error?.message} id={id} label={label}>
      <div className='relative'>
        {icon && (
          <span
            aria-hidden='true'
            className='pointer-events-none absolute inset-y-0 left-4 z-1 flex items-center text-muted [&_svg]:size-4'
          >
            {icon}
          </span>
        )}
        <Input
          {...props}
          ref={field.ref}
          className={cn(
            'h-13',
            icon && 'pl-11',
            (type === 'password' || canClear) && 'pr-14',
            props.className
          )}
          aria-describedby={fieldState.error ? `${id}-error` : undefined}
          aria-invalid={Boolean(fieldState.error)}
          id={id}
          name={field.name}
          type={type === 'password' && passwordVisible ? 'text' : type}
          value={value}
          onBlur={field.onBlur}
          onChange={(event) => {
            const value = event.currentTarget.value;
            field.onChange(type === 'number' ? (value === '' ? Number.NaN : Number(value)) : value);
          }}
        />
        {canClear && (
          <Button
            aria-label={`Очистить поле «${label}»`}
            className='absolute top-1/2 right-1 -translate-y-1/2'
            disabled={props.disabled}
            size='icon'
            type='button'
            variant='ghost'
            onClick={() => {
              field.onChange(type === 'number' ? Number.NaN : '');
              document.getElementById(id)?.focus();
            }}
          >
            <XIcon aria-hidden='true' />
          </Button>
        )}
        {type === 'password' && (
          <Button
            aria-label={passwordVisible ? 'Скрыть пароль' : 'Показать пароль'}
            aria-pressed={passwordVisible}
            className='absolute top-1/2 right-1 -translate-y-1/2'
            disabled={props.disabled}
            size='icon'
            type='button'
            variant='ghost'
            onClick={() => togglePassword()}
          >
            {passwordVisible ? <EyeOffIcon /> : <EyeIcon />}
          </Button>
        )}
      </div>
    </Field>
  );
};
