'use client';

import type { ImageProps } from 'next/image';
import type { Ref } from 'react';

import { useOnline } from '@siberiacancode/reactuse';
import Image from 'next/image';
import { useState } from 'react';

type BookCoverProps = Pick<ImageProps, 'alt' | 'className' | 'draggable' | 'height' | 'width'> & {
  ref?: Ref<HTMLImageElement>;
  cover?: string | null;
};

export const BookCover = ({ cover, alt, ...props }: BookCoverProps) => {
  const online = useOnline();
  const [failed, setFailed] = useState<string>();
  const source = cover && online && failed !== cover ? cover : '/book-cover.svg';
  return <Image {...props} unoptimized alt={alt} src={source} onError={() => setFailed(source)} />;
};
