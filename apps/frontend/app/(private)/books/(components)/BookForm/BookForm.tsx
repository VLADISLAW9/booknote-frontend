'use client';

import Image from 'next/image';
import { Controller } from 'react-hook-form';

import { Field } from '@/src/components/Field/Field';
import { FormInput } from '@/src/components/Field/FormInput';
import { Button } from '@/src/components/ui/button';
import { DatePickerInput } from '@/src/components/ui/date-picker-input';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/src/components/ui/select';
import { Textarea } from '@/src/components/ui/textarea';

import type { UseBookFormParams } from './hooks';

import { READING_STATUS_OPTIONS } from './constants';
import { useBookForm } from './hooks';

type BookFormProps = UseBookFormParams;

export const BookForm = (props: BookFormProps) => {
  const { form, functions, state } = useBookForm(props);

  return (
    <form noValidate className='flex flex-col gap-5.5' onSubmit={functions.onSubmit}>
      <h1>{props.action === 'add' ? 'Добавить книгу' : 'Изменить книгу'}</h1>
      <div className='grid gap-4'>
        <Image
          unoptimized
          alt={
            state.previewSrc === '/book-cover.svg' ? 'Стандартная обложка' : 'Предпросмотр обложки'
          }
          className='h-[300px] w-[200px] max-w-full justify-self-center rounded-[18px] object-cover'
          height={300}
          referrerPolicy='no-referrer'
          src={state.previewSrc}
          width={200}
          onError={functions.onCoverError}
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
      {state.showReadingFields && (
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
          {state.showCurrentPage && (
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
        <Controller
          render={({ field, fieldState }) => (
            <Field error={fieldState.error?.message} id={field.name} label='Начало чтения'>
              <DatePickerInput {...field} disabled={state.loading} id={field.name} />
            </Field>
          )}
          control={form.control}
          name='startedAt'
        />
        <Controller
          render={({ field, fieldState }) => (
            <Field error={fieldState.error?.message} id={field.name} label='Завершение чтения'>
              <DatePickerInput {...field} disabled={state.loading} id={field.name} />
            </Field>
          )}
          control={form.control}
          name='finishedAt'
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
        <Textarea
          aria-describedby={form.formState.errors.annotation ? 'annotation-error' : undefined}
          aria-invalid={!!form.formState.errors.annotation}
          className='min-h-32 resize-y'
          {...form.register('annotation')}
          disabled={state.loading}
          id='annotation'
          placeholder='Напишите аннотацию к книге...'
          rows={4}
        />
      </Field>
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
