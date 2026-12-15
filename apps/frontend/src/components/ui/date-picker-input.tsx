'use client';

import type { ComponentProps } from 'react';

import { useDisclosure } from '@siberiacancode/reactuse';
import { format, parseISO } from 'date-fns';
import { CalendarIcon } from 'lucide-react';
import { ru } from 'react-day-picker/locale';

import { Button } from './button';
import { Calendar } from './calendar';
import { Popover, PopoverContent, PopoverTrigger } from './popover';

interface DatePickerInputProps extends Omit<ComponentProps<'button'>, 'onChange' | 'value'> {
  value: string;
  onChange: (value: string) => void;
}

export const DatePickerInput = ({ value, onChange, ...props }: DatePickerInputProps) => {
  const popup = useDisclosure();
  const selected = value ? parseISO(value) : undefined;
  const select = (date?: Date) => {
    onChange(date ? format(date, 'yyyy-MM-dd') : '');
    popup.close();
  };
  return (
    <Popover open={popup.opened} onOpenChange={popup.toggle}>
      <PopoverTrigger asChild>
        <Button className='w-full justify-start font-normal' type='button' {...props}>
          <CalendarIcon aria-hidden='true' />
          {selected ? format(selected, 'dd.MM.yyyy') : 'Выберите дату'}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        aria-label='Выбор даты'
        className='w-auto [--lg-base:rgba(255,255,255,0.95)] max-h-[var(--radix-popover-content-available-height)] overflow-y-auto p-3'
        collisionPadding={8}
      >
        <Calendar
          autoFocus
          defaultMonth={selected}
          locale={ru}
          mode='single'
          selected={selected}
          variant='default'
          onSelect={select}
        />
        {selected && (
          <Button className='w-full' type='button' variant='ghost' onClick={() => select()}>
            Очистить дату
          </Button>
        )}
      </PopoverContent>
    </Popover>
  );
};
