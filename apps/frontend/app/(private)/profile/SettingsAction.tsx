import type { ReactNode } from 'react';

import { ChevronRightIcon } from 'lucide-react';

interface SettingsActionProps {
  children: ReactNode;
  destructive?: boolean;
  detail?: string;
  disabled?: boolean;
  icon: ReactNode;
  onClick: () => void;
}

export const SettingsAction = ({
  children,
  detail,
  destructive,
  disabled,
  icon,
  onClick
}: SettingsActionProps) => (
  <button
    className={`flex min-h-13 w-full items-center gap-3 px-4 py-3 text-left text-sm font-medium hover:bg-white/40 focus-visible:outline-2 focus-visible:-outline-offset-2 disabled:opacity-50 ${destructive ? 'text-danger' : ''}`}
    disabled={disabled}
    type='button'
    onClick={onClick}
  >
    <span aria-hidden='true' className='shrink-0 [&_svg]:size-5'>
      {icon}
    </span>
    <span className='min-w-0 flex-1'>{children}</span>
    {detail && <span className='text-xs text-muted'>{detail}</span>}
    <ChevronRightIcon aria-hidden='true' className='shrink-0 text-muted' size={16} />
  </button>
);
