import * as React from 'react';

import type { LiquidProps } from '@/src/lib/liquid-glass/material';

import { liquidProps, resolveVariant } from '@/src/lib/liquid-glass/material';
import { cn } from '@/src/lib/utils';

const Input = ({
  className,
  type,
  variant,
  material,
  tint,
  glass,
  webgl,
  style,
  ...props
}: React.ComponentProps<'input'> &
  LiquidProps & {
    variant?: 'default' | 'liquid';
  }) => {
  const v = resolveVariant<'default' | 'liquid'>(variant, material);
  const base = cn(
    'file:text-foreground placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground flex w-full min-w-0 text-base transition-[color,box-shadow,scale] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm',
    'focus-visible:ring-ring/50 focus-visible:ring-[3px]',
    'aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive'
  );
  const own =
    v.variant === 'liquid'
      ? liquidProps(
          { role: 'control', material: v.material, tint, glass, webgl },
          { className: cn(base, 'h-11 px-4', className), style }
        )
      : {
          className: cn(
            base,
            'h-9 rounded-md border px-3 py-1 dark:bg-input/30 border-input bg-transparent shadow-xs focus-visible:border-ring',
            className
          ),
          style
        };

  return <input data-slot='input' type={type} {...own} {...props} />;
};

export { Input };
