import { useIsomorphicLayoutEffect } from '@siberiacancode/reactuse';
import { useRef } from 'react';

export const useFilterIndicator = ({ status }: { status: string }) => {
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const previousRef = useRef<HTMLSpanElement | null>(null);

  useIsomorphicLayoutEffect(() => {
    const current = indicatorRef.current;
    const from = previousRef.current;
    previousRef.current = current;
    if (
      !current ||
      !from ||
      from === current ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return;

    const start = from.getBoundingClientRect();
    // A rapid second tap should continue from the in-flight position.
    from.getAnimations().forEach((animation) => animation.cancel());
    const end = current.getBoundingClientRect();
    if (!end.width || !start.width) return;
    current.animate(
      [
        {
          transform: `translate(${start.left - end.left}px, ${start.top - end.top}px) scaleX(${start.width / end.width})`
        },
        { transform: 'none' }
      ],
      { duration: 240, easing: 'cubic-bezier(.22,1,.36,1)' }
    );
  }, [status]);

  return indicatorRef;
};
