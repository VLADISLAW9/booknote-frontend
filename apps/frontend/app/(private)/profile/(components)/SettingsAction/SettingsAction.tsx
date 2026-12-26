import type { ComponentProps, ReactNode } from 'react';

import { ChevronRightIcon } from 'lucide-react';

interface SettingsActionProps extends ComponentProps<'button'> {
  children: ReactNode;
  destructive?: boolean;
  detail?: string;
  icon: ReactNode;
}

export const SettingsAction = ({
  children,
  detail,
  destructive,
  icon,
  ...props
}: SettingsActionProps) => (
  <button
    {...props}
    className={`flex min-h-13 w-full items-center gap-3 px-4 py-3 text-left text-sm font-medium hover:bg-white/40 focus-visible:outline-2 focus-visible:-outline-offset-2 disabled:opacity-50 ${destructive ? 'text-danger' : ''}`}
    type='button'
  >
    <span aria-hidden='true' className='shrink-0 [&_svg]:size-5'>
      {icon}
    </span>
    <span className='min-w-0 flex-1'>{children}</span>
    {detail && <span className='text-xs text-muted'>{detail}</span>}
    <ChevronRightIcon aria-hidden='true' className='shrink-0 text-muted' size={16} />
  </button>
);
