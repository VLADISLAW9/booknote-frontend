import type * as React from 'react';

import type { LiquidProps } from '@/src/lib/liquid-glass/material';

import { liquidProps, resolveVariant } from '@/src/lib/liquid-glass/material';
import { cn } from '@/src/lib/utils';

export interface EmptyStateProps extends React.ComponentProps<'div'>, LiquidProps {
  variant?: 'default' | 'liquid';
}

const EmptyState = ({
  ref,
  className,
  variant,
  material,
  tint,
  glass,
  webgl,
  style,
  children,
  ...props
}: EmptyStateProps) => {
  const v = resolveVariant<'default' | 'liquid'>(variant, material);
  const base = 'flex flex-col items-center justify-center p-12 text-center';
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

  return (
    <div ref={ref} {...own} {...props}>
      {children}
    </div>
  );
};
EmptyState.displayName = 'EmptyState';

const EmptyStateIcon = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn('mb-4 text-muted-foreground', className)} {...props} />
);

const EmptyStateTitle = ({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) => (
  <h2 className={cn('text-lg font-semibold text-foreground mb-2', className)} {...props} />
);

const EmptyStateDescription = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) => (
  <p className={cn('text-sm text-muted-foreground max-w-sm', className)} {...props} />
);

export { EmptyState, EmptyStateDescription, EmptyStateIcon, EmptyStateTitle };
