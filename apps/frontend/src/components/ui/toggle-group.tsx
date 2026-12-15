'use client';

import type * as React from 'react';

import * as ToggleGroupPrimitive from '@radix-ui/react-toggle-group';

import type { LiquidProps } from '@/src/lib/liquid-glass/material';

import { liquidProps, resolveVariant } from '@/src/lib/liquid-glass/material';
import { cn } from '@/src/lib/utils';

const ToggleGroup = ({
  ref,
  className,
  variant,
  material,
  tint,
  glass,
  webgl,
  style,
  ...props
}: React.ComponentProps<typeof ToggleGroupPrimitive.Root> &
  LiquidProps & {
    variant?: 'default' | 'liquid';
  }) => {
  const v = resolveVariant<'default' | 'liquid'>(variant, material);
  const lg =
    v.variant === 'liquid'
      ? liquidProps({ role: 'bar', material: v.material, tint, glass, webgl }, { className: 'p-1' })
      : null;

  return (
    <ToggleGroupPrimitive.Root
      ref={ref}
      {...lg}
      className={cn(
        'inline-flex items-center justify-center',
        lg ? lg.className : 'rounded-md',
        className
      )}
      style={{ ...lg?.style, ...style }}
      {...props}
    />
  );
};

ToggleGroup.displayName = ToggleGroupPrimitive.Root.displayName;

const ToggleGroupItem = ({
  ref,
  className,
  ...props
}: React.ComponentProps<typeof ToggleGroupPrimitive.Item>) => (
  <ToggleGroupPrimitive.Item
    ref={ref}
    className={cn(
      'inline-flex items-center justify-center rounded-full min-h-11 px-2 py-1 text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
      'text-foreground data-[state=off]:bg-white/50 data-[state=off]:hover:bg-white/80',
      'data-[state=on]:bg-primary data-[state=on]:text-primary-foreground',
      className
    )}
    {...props}
  />
);

ToggleGroupItem.displayName = ToggleGroupPrimitive.Item.displayName;

export { ToggleGroup, ToggleGroupItem };
