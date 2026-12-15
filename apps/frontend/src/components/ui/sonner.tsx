'use client';

import { Toaster as Sonner } from 'sonner';

type ToasterProps = React.ComponentProps<typeof Sonner>;

const Toaster = ({ ...props }: ToasterProps) => (
  <Sonner
    toastOptions={{
      classNames: {
        toast: 'group toast lg lg-regular lg-overlay text-foreground',
        description: 'group-[.toast]:text-muted-foreground',
        actionButton: 'lg lg-regular lg-inline',
        cancelButton: 'lg lg-regular lg-inline',
        closeButton: 'lg lg-regular lg-inline',
        success: 'group-[.toast]:border-green-500/30',
        error: 'group-[.toast]:border-red-500/30',
        warning: 'group-[.toast]:border-yellow-500/30',
        info: 'group-[.toast]:border-blue-500/30'
      }
    }}
    className='toaster group'
    theme='light'
    {...props}
  />
);

export { Toaster };
