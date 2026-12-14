'use client';

import { useDebounceValue } from '@siberiacancode/reactuse';
import Image from 'next/image';
import { useState } from 'react';
import { Controller, useWatch } from 'react-hook-form';

import { Field } from '@/src/components/Field/Field';
import { FormInput } from '@/src/components/Field/FormInput';
import { Button } from '@/src/components/ui/button';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/src/components/ui/select';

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
  const debouncedCover = useDebounceValue(cover, 350);
  const [failedCover, setFailedCover] = useState<string>();
  const isCoverUrl = /^https?:\/\//i.test(debouncedCover) && URL.canParse(debouncedCover);
  const isLocalCover = /^\/(?![/\\])/.test(debouncedCover);
  const previewSrc =
    cover && (isCoverUrl || isLocalCover) && debouncedCover !== failedCover
      ? debouncedCover
      : '/book-cover.svg';
  const isEditing = props.action === 'edit';
  const showReadingFields = isEditing || readingStatus !== 'Не прочитано';
  const showCurrentPage = isEditing || readingStatus === 'Читаю';

  return (
    <form noValidate className='flex flex-col gap-5.5' onSubmit={functions.onSubmit}>
      <h1>{props.action === 'add' ? 'Добавить книгу' : 'Изменить книгу'}</h1>
      <div className='grid gap-4'>
        <Image
          unoptimized
          alt={previewSrc === '/book-cover.svg' ? 'Стандартная обложка' : 'Предпросмотр обложки'}
          className='h-[300px] w-[200px] max-w-full justify-self-center rounded-[18px] object-cover'
          height={300}
          referrerPolicy='no-referrer'
          src={previewSrc}
          width={200}
          onError={() => setFailedCover(previewSrc)}
        />
        <FormInput
          clearable
          control={form.control}
          disabled={state.loading}
          label='Ссылка на обложку'
          name='cover'
          placeholder='https://…'
        />
      </div>
      <FormInput
        required
        control={form.control}
        disabled={state.loading}
        label='Название *'
        name='title'
        placeholder='Введите название книги...'
      />
      <FormInput
        required
        control={form.control}
        disabled={state.loading}
        label='Автор *'
        name='author'
        placeholder='Введите автора книги...'
      />
      <Controller
        render={({ field, fieldState }) => (
          <Field error={fieldState.error?.message} id='reading-status' label='Статус чтения'>
            <Select
              disabled={state.loading}
              name={field.name}
              value={field.value}
              onValueChange={functions.onReadingStatusChange}
            >
              <SelectTrigger
                ref={field.ref}
                aria-describedby={fieldState.error ? 'reading-status-error' : undefined}
                aria-invalid={Boolean(fieldState.error)}
                className='h-13 w-full'
                id='reading-status'
                onBlur={field.onBlur}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {READING_STATUS_OPTIONS.map(({ label, value }) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>
        )}
        control={form.control}
        name='readingStatus'
      />
      {showReadingFields && (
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
      )}
      <div className='grid gap-3 min-[380px]:grid-cols-2'>
        <FormInput
          control={form.control}
          disabled={state.loading}
          label='Начало чтения'
          name='startedAt'
          type='date'
        />
        <FormInput
          control={form.control}
          disabled={state.loading}
          label='Завершение чтения'
          name='finishedAt'
          type='date'
        />
      </div>
      <FormInput
        control={form.control}
        disabled={state.loading}
        label='Жанр'
        name='genre'
        placeholder='Введите жанр книги...'
      />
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
        aria-busy={state.loading}
        className='mt-2.5 w-full'
        disabled={state.loading}
        size='lg'
        type='submit'
        variant='default'
      >
        {props.action === 'add' ? 'Добавить книгу' : 'Сохранить изменения'}
      </Button>
    </form>
  );
};
