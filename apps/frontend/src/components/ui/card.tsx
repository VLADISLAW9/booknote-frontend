import * as React from 'react';

import type { LiquidProps } from '@/src/lib/liquid-glass/material';

import { liquidProps, resolveVariant } from '@/src/lib/liquid-glass/material';
import { cn } from '@/src/lib/utils';

const Card = ({
  className,
  variant,
  material,
  tint,
  glass,
  webgl,
  style,
  ...props
}: React.ComponentProps<'div'> &
  LiquidProps & {
    variant?: 'default' | 'liquid';
  }) => {
  const v = resolveVariant<'default' | 'liquid'>(variant, material);
  const base = 'flex flex-col gap-6 py-6';
  const own =
    v.variant === 'liquid'
      ? liquidProps(
          { role: 'surface', material: v.material, tint, glass, webgl },
          { className: cn(base, className), style }
        )
      : {
          className: cn(
            base,
            'rounded-xl bg-card text-card-foreground border shadow-sm',
            className
          ),
          style
        };

  return <div data-slot='card' {...own} {...props} />;
};

const CardHeader = ({ className, ...props }: React.ComponentProps<'div'>) => (
  <div
    className={cn(
      '@container/card-header grid auto-rows-min grid-rows-[auto_auto] items-start gap-1.5 px-6 has-data-[slot=card-action]:grid-cols-[1fr_auto] [.border-b]:pb-6',
      className
    )}
    data-slot='card-header'
    {...props}
  />
);

const CardTitle = ({ className, ...props }: React.ComponentProps<'div'>) => (
  <div className={cn('leading-none font-semibold', className)} data-slot='card-title' {...props} />
);

const CardDescription = ({ className, ...props }: React.ComponentProps<'div'>) => (
  <div
    className={cn('text-muted-foreground text-sm', className)}
    data-slot='card-description'
    {...props}
  />
);

const CardAction = ({ className, ...props }: React.ComponentProps<'div'>) => (
  <div
    className={cn('col-start-2 row-span-2 row-start-1 self-start justify-self-end', className)}
    data-slot='card-action'
    {...props}
  />
);

const CardContent = ({ className, ...props }: React.ComponentProps<'div'>) => (
  <div className={cn('px-6', className)} data-slot='card-content' {...props} />
);

const CardFooter = ({ className, ...props }: React.ComponentProps<'div'>) => (
  <div
    className={cn('flex items-center px-6 [.border-t]:pt-6', className)}
    data-slot='card-footer'
    {...props}
  />
);

export { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle };
