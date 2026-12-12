'use client';

import { Button, Select } from 'glisse';
import Image from 'next/image';
import { Controller, useWatch } from 'react-hook-form';

import { Field } from '@/src/components/Field/Field';
import { FormInput } from '@/src/components/Field/FormInput';

import type { UseBookFormParams } from './hooks';

import { READING_STATUSES } from '../../(constants)';
import { useBooksForm } from './hooks';

const READING_STATUS_OPTIONS = READING_STATUSES.map((value) => ({
  label: value === 'Не прочитано' ? 'Хочу прочитать' : value,
  value
}));

type BookFormProps = UseBookFormParams;

export const BookForm = (props: BookFormProps) => {
  const { form, functions, state } = useBooksForm(props);

  const readingStatus = useWatch({ control: form.control, name: 'readingStatus' });
  const cover = useWatch({ control: form.control, name: 'cover' }).trim();
  const isEditing = props.action === 'edit';
  const showReadingFields = isEditing || readingStatus !== 'Не прочитано';
  const showCurrentPage = isEditing || readingStatus === 'Читаю';
  const showFinishedAt = isEditing || readingStatus === 'Прочитано';

  return (
    <form noValidate className='flex flex-col gap-5.5' onSubmit={functions.onSubmit}>
      <h1>{props.action === 'add' ? 'Добавить книгу' : 'Изменить книгу'}</h1>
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
              onValueChange={functions.onReadingStatusChange}
            />
          </Field>
        )}
        control={form.control}
        name='readingStatus'
      />
      {showReadingFields && (
        <>
          <div className='grid gap-4 min-[481px]:grid-cols-2'>
            <FormInput
              control={form.control}
              disabled={state.loading}
              label='Всего страниц'
              min={0}
              name='totalPages'
              placeholder='Если известно'
              step={1}
              type='number'
            />
            {showCurrentPage && (
              <FormInput
                control={form.control}
                disabled={state.loading}
                label='Текущая страница'
                min={0}
                name='currentPage'
                step={1}
                type='number'
              />
            )}
          </div>
          <div className='grid gap-4 min-[481px]:grid-cols-2'>
            <FormInput
              control={form.control}
              disabled={state.loading}
              label='Дата начала чтения'
              name='startedAt'
              type='date'
            />
            {showFinishedAt && (
              <FormInput
                control={form.control}
                disabled={state.loading}
                label='Дата завершения чтения'
                name='finishedAt'
                type='date'
              />
            )}
          </div>
        </>
      )}
      <FormInput
        control={form.control}
        disabled={state.loading}
        label='Жанр'
        name='genre'
        placeholder='Введите жанр книги...'
      />
      <FormInput
        control={form.control}
        disabled={state.loading}
        label='Обложка'
        name='cover'
        placeholder='Укажите ссылку на обложку...'
      />
      {/^https?:\/\//i.test(cover) && (
        <Image
          unoptimized
          key={cover}
          alt='Предпросмотр обложки'
          className='h-28 w-20 rounded-lg object-cover'
          height={112}
          src={cover}
          width={80}
          onError={(event) => {
            event.currentTarget.hidden = true;
          }}
        />
      )}
      <Field error={form.formState.errors.annotation?.message} id='annotation' label='Аннотация'>
        <textarea
          className='w-full resize-y rounded-[18px] border border-[#91ada1] bg-white/45 p-3.5 disabled:opacity-50'
          {...form.register('annotation')}
          disabled={state.loading}
          id='annotation'
          placeholder='Напишите аннотацию к книге...'
          rows={4}
        />
      </Field>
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
        {props.action === 'add' ? 'Добавить книгу' : 'Сохранить изменения'}
      </Button>
    </form>
  );
};
