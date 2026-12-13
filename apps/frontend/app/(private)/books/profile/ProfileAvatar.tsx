'use client';

import { UserRound } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';

interface ProfileAvatarProps {
  size: number;
  url: string | null;
}

export const ProfileAvatar = ({ size, url }: ProfileAvatarProps) => {
  const [failedUrl, setFailedUrl] = useState<string>();

  return (
    <div
      className='grid shrink-0 place-items-center overflow-hidden rounded-3xl border border-current/15'
      style={{ width: size, height: size }}
    >
      {url && url !== failedUrl ? (
        <Image
          unoptimized
          alt=''
          className='size-full object-cover'
          height={size}
          referrerPolicy='no-referrer'
          src={url}
          width={size}
          onError={() => setFailedUrl(url)}
        />
      ) : (
        <UserRound aria-hidden='true' size={size / 3} />
      )}
    </div>
  );
};
