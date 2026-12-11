'use client';
import type { ReactNode } from 'react';

import {
  AppShell,
  AppShellFooter,
  AppShellHeader,
  AppShellMain,
  Avatar,
  Flex,
  SegmentedControl
} from '@mantine/core';
import { LibraryBigIcon, PlusIcon, User2Icon } from 'lucide-react';
import { redirect } from 'next/navigation';

import { Logotype } from '@/src/components';
import { ROUTES } from '@/src/utils/constants';

interface BooksLayoutProps {
  children: ReactNode;
}

const BooksLayout = ({ children }: BooksLayoutProps) => (
  <html lang='ru'>
    <body>
      <AppShell footer={{ height: 80 }} header={{ height: 80 }} padding='30'>
        <AppShellHeader px='xl' py='lg' withBorder={false}>
          <Flex align='center' justify='space-between'>
            <Flex align='center' gap='sm'>
              <Logotype size={42} />
            </Flex>
            <Avatar size={42} />
          </Flex>
        </AppShellHeader>
        <AppShellMain>{children}</AppShellMain>
        <AppShellFooter px='xl' withBorder={false}>
          <SegmentedControl
            fullWidth
            data={[
              {
                value: ROUTES.BOOKS,
                label: <LibraryBigIcon size={24} />
              },
              {
                value: ROUTES.BOOK_ADD,
                label: <PlusIcon size={24} />
              },
              {
                value: ROUTES.PROFILE,
                label: <User2Icon size={24} />
              }
            ]}
            color='primary'
            size='lg'
            onChange={(value) => redirect(value)}
          />
        </AppShellFooter>
      </AppShell>
    </body>
  </html>
);

export default BooksLayout;
