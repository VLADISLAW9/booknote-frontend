'use client';

import { Button, Select } from 'glisse';
import { Controller } from 'react-hook-form';

import type { ReadingStatus } from '@/generated/api';

import { Field } from '@/src/components/Field/Field';
import { FormInput } from '@/src/components/Field/FormInput';

import type { UseBookFormParams } from './hooks';

import { useBooksForm } from './hooks';

const READING_STATUS_OPTIONS: { label: ReadingStatus; value: ReadingStatus }[] = [
  { label: 'Читаю', value: 'Читаю' },
  { label: 'Прочитано', value: 'Прочитано' },
  { label: 'Не прочитано', value: 'Не прочитано' }
];

type BookFormProps = UseBookFormParams;

export const BookForm = (props: BookFormProps) => {
  const { form, functions, state } = useBooksForm(props);
  const inputProps = { control: form.control, disabled: state.loading };
  const annotationError = form.formState.errors.annotation?.message;

  return (
    <form noValidate className='form-stack book-form' onSubmit={functions.onSubmit}>
      <h1>{props.action === 'add' ? 'Добавить книгу' : 'Изменить книгу'}</h1>
      <FormInput
        {...inputProps}
        label='Обложка'
        name='cover'
        placeholder='Укажите ссылку на обложку...'
      />
      <FormInput
        {...inputProps}
        label='Название'
        name='title'
        placeholder='Введите название книги...'
      />
      <FormInput
        {...inputProps}
        label='Автор'
        name='author'
        placeholder='Введите автора книги...'
      />
      <FormInput {...inputProps} label='Жанр' name='genre' placeholder='Введите жанр книги...' />
      <div className='two-columns'>
        <FormInput
          {...inputProps}
          label='Всего страниц'
          min={1}
          name='totalPages'
          step={1}
          type='number'
        />
        <FormInput
          {...inputProps}
          label='Текущая страница'
          min={0}
          name='currentPage'
          step={1}
          type='number'
        />
      </div>
      <Controller
        render={({ field, fieldState }) => (
          <Field error={fieldState.error?.message} id='reading-status' label='Статус чтения'>
            <Select
              ref={field.ref}
              aria-describedby={fieldState.error ? 'reading-status-error' : undefined}
              aria-invalid={Boolean(fieldState.error)}
              disabled={state.loading}
              id='reading-status'
              items={READING_STATUS_OPTIONS}
              name={field.name}
              size='lg'
              value={field.value}
              onBlur={field.onBlur}
              onValueChange={field.onChange}
            />
          </Field>
        )}
        control={form.control}
        name='readingStatus'
      />
      <Field error={annotationError} id='annotation' label='Аннотация'>
        <textarea
          {...form.register('annotation')}
          aria-describedby={annotationError ? 'annotation-error' : undefined}
          aria-invalid={Boolean(annotationError)}
          disabled={state.loading}
          id='annotation'
          placeholder='Напишите аннотацию к книге...'
          rows={4}
        />
      </Field>
      <div className='two-columns'>
        <FormInput {...inputProps} label='Дата начала чтения' name='startedAt' type='date' />
        <FormInput {...inputProps} label='Дата завершения чтения' name='finishedAt' type='date' />
      </div>
      <Button loading={state.loading} size='lg' type='submit' variant='filled'>
        {props.action === 'add' ? 'Создать' : 'Изменить'}
      </Button>
    </form>
  );
};
