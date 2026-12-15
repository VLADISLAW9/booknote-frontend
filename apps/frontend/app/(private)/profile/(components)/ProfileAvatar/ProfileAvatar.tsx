'use client';

import { UserRound } from 'lucide-react';

import { Avatar, AvatarFallback, AvatarImage } from '@/src/components/ui/avatar';

interface ProfileAvatarProps {
  size: number;
  url: string | null;
}

export const ProfileAvatar = ({ size, url }: ProfileAvatarProps) => (
  <Avatar className='rounded-3xl border border-current/15' style={{ width: size, height: size }}>
    {url && <AvatarImage alt='' className='object-cover' referrerPolicy='no-referrer' src={url} />}
    <AvatarFallback>
      <UserRound aria-hidden='true' size={size / 3} />
    </AvatarFallback>
  </Avatar>
);
