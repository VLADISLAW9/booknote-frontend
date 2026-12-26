'use client';

import { LibraryLink } from '@/app/(private)/(components)/LibraryLink/LibraryLink';
import { useLibraryNavigation } from '@/app/(private)/(hooks)/useLibraryNavigation';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { ROUTES } from '@/src/utils/constants';

import { NAVIGATION_ITEMS } from './constants';
import { useNavigation } from './hooks';

export const Navigation = () => {
  const { state, functions } = useNavigation();
  const { href } = useLibraryNavigation();
  return (
    <nav
      aria-label='Основная навигация'
      className='absolute bottom-[max(20px,env(safe-area-inset-bottom))] left-1/2 flex w-[calc(100%_-_32px)] max-w-[440px] -translate-x-1/2 justify-center'
    >
      <Card className='w-full rounded-full p-1'>
        <div className='relative grid touch-pan-y grid-cols-4 select-none'>
          <span
            aria-hidden='true'
            className='absolute inset-y-0 left-0 w-1/4 rounded-full bg-primary shadow-[inset_0_1px_2px_#ffffff66,0_2px_6px_#183b3526] motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(.22,1.24,.36,1)] data-[dragging=true]:bg-primary/20 data-[dragging=true]:transition-none motion-safe:data-[dragging=true]:scale-105'
            data-dragging={state.dragging}
            style={{ transform: `translateX(${state.position * 100}%)` }}
          />
          {NAVIGATION_ITEMS.map((item) => (
            <Button
              asChild
              key={item.href}
              className='relative h-11 transition-colors hover:bg-transparent active:bg-transparent motion-safe:active:[&_svg]:scale-90 motion-safe:[&_svg]:transition-transform aria-[current=page]:text-primary-foreground data-[dragging=true]:text-foreground'
              size='sm'
              variant='ghost'
            >
              <LibraryLink
                {...functions}
                aria-current={item.href === state.activeTab ? 'page' : undefined}
                aria-label={item.label}
                data-dragging={state.dragging}
                draggable={false}
                href={item.href === ROUTES.BOOKS ? href : item.href}
                scroll={item.href !== ROUTES.BOOKS}
              >
                <item.Icon aria-hidden='true' className='size-6' />
              </LibraryLink>
            </Button>
          ))}
        </div>
      </Card>
    </nav>
  );
};
