'use client';

import type { ComponentProps } from 'react';
import type { Control, FieldPath, FieldValues } from 'react-hook-form';

import { Button, Input } from 'glisse';
import { EyeIcon, EyeOffIcon } from 'lucide-react';
import { useId, useState } from 'react';
import { useController } from 'react-hook-form';

import { Field } from './Field';

interface FormInputProps<T extends FieldValues> extends Omit<
  ComponentProps<typeof Input>,
  'defaultValue' | 'name' | 'onValueChange' | 'value'
> {
  control: Control<T>;
  label: string;
  name: FieldPath<T>;
}

export const FormInput = <T extends FieldValues>({
  control,
  label,
  name,
  type,
  ...props
}: FormInputProps<T>) => {
  const id = useId();
  const [passwordVisible, setPasswordVisible] = useState(false);
  const { field, fieldState } = useController({ control, name });

  return (
    <Field error={fieldState.error?.message} id={id} label={label}>
      <Input
        {...props}
        ref={field.ref}
        trailing={
          type === 'password' ? (
            <Button
              aria-label={passwordVisible ? 'Скрыть пароль' : 'Показать пароль'}
              aria-pressed={passwordVisible}
              disabled={props.disabled}
              icon={passwordVisible ? <EyeOffIcon /> : <EyeIcon />}
              size='sm'
              onClick={() => setPasswordVisible((visible) => !visible)}
            />
          ) : (
            props.trailing
          )
        }
        aria-describedby={fieldState.error ? `${id}-error` : undefined}
        aria-invalid={Boolean(fieldState.error)}
        className='max-w-none!'
        id={id}
        name={field.name}
        size='lg'
        type={type === 'password' && passwordVisible ? 'text' : type}
        value={String(Number.isNaN(field.value) ? '' : (field.value ?? ''))}
        onBlur={field.onBlur}
        onValueChange={(value) =>
          field.onChange(type === 'number' ? (value === '' ? Number.NaN : Number(value)) : value)
        }
      />
    </Field>
  );
};
