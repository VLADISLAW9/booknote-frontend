import type { HTMLAttributes } from 'react';

import { cn } from '@/src/lib/utils';

const Skeleton = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn('rounded-xl bg-foreground/10 motion-safe:animate-pulse', className)}
    {...props}
  />
);

export { Skeleton };
