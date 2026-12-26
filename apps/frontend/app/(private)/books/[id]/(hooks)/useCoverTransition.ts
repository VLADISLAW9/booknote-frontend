import { useIsomorphicLayoutEffect } from '@siberiacancode/reactuse';
import { useRef } from 'react';

import { useLibraryNavigation } from '@/app/(private)/(hooks)/useLibraryNavigation';

interface CoverTransitionParams {
  finished: boolean;
  id?: string;
}

export const useCoverTransition = ({ id, finished }: CoverTransitionParams) => {
  const { coverOriginRef, viewportRef } = useLibraryNavigation();
  const previousRef = useRef({ id, finished });
  const coverRef = useRef<HTMLImageElement>(null);

  useIsomorphicLayoutEffect(() => {
    const image = coverRef.current;
    const origin = coverOriginRef.current;
    if (!image || !origin || origin.id !== id) return;
    coverOriginRef.current = null;
    if (
      performance.now() - origin.time > 1000 ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return;

    const end = image.getBoundingClientRect();
    const start = origin.rect;
    if (!end.width || !end.height || !start.width || !start.height) return;
    // The parent resets the scroll viewport just after its children's layout effects.
    const x = start.left - end.left + (start.width - end.width) / 2;
    const y =
      start.top - end.top + (start.height - end.height) / 2 - (viewportRef.current?.scrollTop ?? 0);
    // Crop to the grid thumbnail without stretching the artwork on wide screens.
    const scale = Math.max(start.width / end.width, start.height / end.height);
    const insetX = (end.width - start.width / scale) / 2;
    const insetY = (end.height - start.height / scale) / 2;
    image.animate(
      [
        {
          zIndex: 1,
          clipPath: `inset(${insetY}px ${insetX}px round ${16 / scale}px)`,
          transform: `translate(${x}px, ${y}px) scale(${scale})`
        },
        { transform: 'none', clipPath: 'inset(0 round 18px)', zIndex: 1 }
      ],
      { duration: 330, easing: 'cubic-bezier(.2,.8,.2,1)' }
    );
  }, [id, coverOriginRef, viewportRef]);

  useIsomorphicLayoutEffect(() => {
    const previous = previousRef.current;
    previousRef.current = { id, finished };
    if (
      !finished ||
      previous.finished ||
      id !== previous.id ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return;

    const animation = coverRef.current?.animate(
      [
        { transform: 'none' },
        { transform: 'translateY(-8px) rotate(-1deg)' },
        { transform: 'none' }
      ],
      { duration: 420, easing: 'ease-in-out' }
    );
    return () => animation?.cancel();
  }, [id, finished]);

  return coverRef;
};
