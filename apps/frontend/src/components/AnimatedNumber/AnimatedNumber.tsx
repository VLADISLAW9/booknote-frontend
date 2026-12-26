'use client';

import { useIsomorphicLayoutEffect } from '@siberiacancode/reactuse';
import { useRef } from 'react';

export const AnimatedNumber = ({ value }: { value: number }) => {
  const numberRef = useRef<HTMLSpanElement>(null);
  const previousRef = useRef(value);

  useIsomorphicLayoutEffect(() => {
    const before = previousRef.current;
    previousRef.current = value;
    if (before === value || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const animation = numberRef.current?.animate(
      [
        { opacity: 0.45, transform: `translateY(${value > before ? 25 : -25}%)` },
        { opacity: 1, transform: 'none' }
      ],
      { duration: 180, easing: 'ease-out' }
    );
    return () => animation?.cancel();
  }, [value]);

  return (
    <span ref={numberRef} className='inline-block tabular-nums'>
      {value}
    </span>
  );
};
