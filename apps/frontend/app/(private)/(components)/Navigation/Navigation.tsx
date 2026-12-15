'use client';

import Link from 'next/link';

import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';

import { NAVIGATION_ITEMS } from './constants';
import { useNavigation } from './hooks';

export const Navigation = () => {
  const { state } = useNavigation();
  return (
    <nav
      aria-label='Основная навигация'
      className='absolute bottom-[max(20px,env(safe-area-inset-bottom))] left-1/2 flex w-[calc(100%_-_32px)] max-w-[440px] -translate-x-1/2 justify-center'
    >
      <Card className='grid w-full grid-cols-3 gap-1 p-1'>
        {NAVIGATION_ITEMS.map((item) => (
          <Button
            asChild
            key={item.href}
            className='h-10'
            size='sm'
            variant={item.href === state.activeTab ? 'default' : 'ghost'}
          >
            <Link
              aria-current={item.href === state.activeTab ? 'page' : undefined}
              aria-label={item.label}
              href={item.href}
            >
              <item.Icon aria-hidden='true' className='size-6' />
            </Link>
          </Button>
        ))}
      </Card>
    </nav>
  );
};
