'use client';

import { UserRound } from 'lucide-react';

import { Avatar, AvatarFallback, AvatarImage } from '@/src/components/ui/avatar';

interface ProfileAvatarProps {
  size: number;
  url: string | null;
}

export const ProfileAvatar = ({ size, url }: ProfileAvatarProps) => (
  <Avatar className='rounded-3xl ring-1 ring-brand/12' style={{ width: size, height: size }}>
    {url && <AvatarImage alt='' className='object-cover' referrerPolicy='no-referrer' src={url} />}
    <AvatarFallback className='rounded-none border-0 shadow-none'>
      <UserRound aria-hidden='true' className='text-brand' size={size / 3} strokeWidth={1.6} />
    </AvatarFallback>
  </Avatar>
);
