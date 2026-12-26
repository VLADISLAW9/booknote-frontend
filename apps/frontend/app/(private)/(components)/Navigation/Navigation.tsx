'use client';

import { LibraryLink } from '@/app/(private)/(components)/LibraryLink/LibraryLink';
import { useLibraryNavigation } from '@/app/(private)/(hooks)/useLibraryNavigation';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { ROUTES } from '@/src/utils/constants';

import { NAVIGATION_ITEMS } from './constants';
import { useNavigation } from './hooks';

export const Navigation = () => {
  const { state } = useNavigation();
  const { href } = useLibraryNavigation();
  const activeIndex = NAVIGATION_ITEMS.findIndex((item) => item.href === state.activeTab);
  return (
    <nav
      aria-label='Основная навигация'
      className='absolute bottom-[max(20px,env(safe-area-inset-bottom))] left-1/2 flex w-[calc(100%_-_32px)] max-w-[440px] -translate-x-1/2 justify-center'
    >
      <Card className='w-full p-1'>
        <div className='relative grid grid-cols-4'>
          <span
            aria-hidden='true'
            className='absolute inset-y-0 left-0 w-1/4 rounded-full bg-primary shadow-xs motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out'
            style={{ transform: `translateX(${activeIndex * 100}%)` }}
          />
          {NAVIGATION_ITEMS.map((item) => (
            <Button
              asChild
              key={item.href}
              className='relative h-10 aria-[current=page]:text-primary-foreground aria-[current=page]:hover:bg-transparent'
              size='sm'
              variant='ghost'
            >
              <LibraryLink
                aria-current={item.href === state.activeTab ? 'page' : undefined}
                aria-label={item.label}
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
