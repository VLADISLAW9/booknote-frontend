'use client';

import { Button, Select } from 'glisse';
import { Controller } from 'react-hook-form';

import { Field } from '@/src/components/Field/Field';
import { FormInput } from '@/src/components/Field/FormInput';

import type { UseBookFormParams } from './hooks';

import { READING_STATUSES } from '../../(constants)';
import { useBooksForm } from './hooks';

const READING_STATUS_OPTIONS = READING_STATUSES.map((value) => ({
  label: value,
  value
}));

type BookFormProps = UseBookFormParams;

export const BookForm = (props: BookFormProps) => {
  const { form, functions, state } = useBooksForm(props);

  return (
    <form noValidate className='flex flex-col gap-5.5' onSubmit={functions.onSubmit}>
      <h1>{props.action === 'add' ? 'Добавить книгу' : 'Изменить книгу'}</h1>
      <FormInput
        control={form.control}
        disabled={state.loading}
        label='Обложка'
        name='cover'
        placeholder='Укажите ссылку на обложку...'
      />
      <FormInput
        control={form.control}
        disabled={state.loading}
        label='Название'
        name='title'
        placeholder='Введите название книги...'
      />
      <FormInput
        control={form.control}
        disabled={state.loading}
        label='Автор'
        name='author'
        placeholder='Введите автора книги...'
      />
      <FormInput
        control={form.control}
        disabled={state.loading}
        label='Жанр'
        name='genre'
        placeholder='Введите жанр книги...'
      />
      <div className='grid gap-4 min-[481px]:grid-cols-2'>
        <FormInput
          control={form.control}
          disabled={state.loading}
          label='Всего страниц'
          min={1}
          name='totalPages'
          step={1}
          type='number'
        />
        <FormInput
          control={form.control}
          disabled={state.loading}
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
      <Field error={form.formState.errors.annotation?.message} id='annotation' label='Аннотация'>
        <textarea
          className='w-full resize-y rounded-[18px] border border-[#91ada1] bg-white/45 p-3.5 disabled:opacity-50'
          {...form.register('annotation')}
          disabled={state.loading}
          placeholder='Напишите аннотацию к книге...'
          rows={4}
        />
      </Field>
      <div className='grid gap-4 min-[481px]:grid-cols-2'>
        <FormInput
          control={form.control}
          disabled={state.loading}
          label='Дата начала чтения'
          name='startedAt'
          type='date'
        />
        <FormInput
          control={form.control}
          disabled={state.loading}
          label='Дата завершения чтения'
          name='finishedAt'
          type='date'
        />
      </div>
      {form.formState.errors.root?.message && (
        <p className='text-[0.85rem] text-danger' role='alert'>
          {form.formState.errors.root.message}
        </p>
      )}
      <Button
        className='mt-2.5 w-full'
        loading={state.loading}
        size='lg'
        type='submit'
        variant='filled'
      >
        {props.action === 'add' ? 'Создать' : 'Изменить'}
      </Button>
    </form>
  );
};
