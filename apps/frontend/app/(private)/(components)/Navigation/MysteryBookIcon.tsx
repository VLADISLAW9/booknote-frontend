import type { ComponentProps } from 'react';

export const MysteryBookIcon = (props: ComponentProps<'svg'>) => (
  <svg
    fill='none'
    stroke='currentColor'
    strokeLinecap='round'
    strokeLinejoin='round'
    strokeWidth={1.7}
    viewBox='0 0 24 24'
    {...props}
  >
    <rect height='17' rx='2.5' transform='rotate(-10 10 13)' width='12' x='4' y='4.5' />
    <path d='M8 10a2 2 0 1 1 3 1.75c-.7.4-1 .75-1 1.75m0 3h.01M19 2v6m-3-3h6m-2 6v3m-1.5-1.5h3' />
  </svg>
);
