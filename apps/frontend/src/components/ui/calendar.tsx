'use client';

import type * as React from 'react';

import { DayPicker } from 'react-day-picker';

import type { LiquidProps } from '@/src/lib/liquid-glass/material';

import { buttonVariants } from '@/src/components/ui/button';
import { liquidProps, resolveVariant } from '@/src/lib/liquid-glass/material';
import { cn } from '@/src/lib/utils';

export type CalendarProps = React.ComponentProps<typeof DayPicker> &
  LiquidProps & {
    variant?: 'default' | 'liquid';
  };

const Calendar = ({
  className,
  classNames,
  showOutsideDays = true,
  variant,
  material,
  tint,
  glass,
  webgl,
  style,
  ...props
}: CalendarProps) => {
  const v = resolveVariant<'default' | 'liquid'>(variant, material);
  const lg =
    v.variant === 'liquid'
      ? liquidProps(
          { role: 'surface', material: v.material, tint, glass, webgl },
          { className: 'p-4 w-fit' }
        )
      : null;

  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      {...lg}
      classNames={{
        months: 'relative',
        month_caption: 'flex items-center justify-center h-10',
        caption_label: 'text-sm font-semibold capitalize',
        nav: 'absolute inset-x-0 top-0 flex justify-between pointer-events-none',
        button_previous: cn(
          buttonVariants({ variant: 'ghost', size: 'icon' }),
          'pointer-events-auto size-10'
        ),
        button_next: cn(
          buttonVariants({ variant: 'ghost', size: 'icon' }),
          'pointer-events-auto size-10'
        ),
        chevron: 'size-5 fill-current',
        weekday: 'size-9 text-xs font-medium text-muted',
        day: 'p-0 text-center',
        day_button: cn(buttonVariants({ variant: 'ghost' }), 'size-9 p-0 font-normal'),
        selected: '[&>button]:bg-primary [&>button]:text-primary-foreground',
        today: '[&>button]:font-bold [&>button]:underline',
        outside: 'opacity-50',
        disabled: 'opacity-30',
        ...classNames
      }}
      className={cn(lg?.className, className)}
      style={{ ...lg?.style, ...style }}
      {...props}
    />
  );
};
export { Calendar };
