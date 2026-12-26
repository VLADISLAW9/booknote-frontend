import type { MouseEvent, PointerEvent } from 'react';

import { usePathname } from 'next/navigation';
import { useRef, useState } from 'react';

import { ROUTES } from '@/src/utils/constants';

import { NAVIGATION_ITEMS } from '../constants';

export const useNavigation = () => {
  const pathname = usePathname();
  const activeTab =
    pathname === ROUTES.BOOK_ADD || pathname === ROUTES.DECK || pathname === ROUTES.PROFILE
      ? pathname
      : ROUTES.BOOKS;
  const activeIndex = NAVIGATION_ITEMS.findIndex((item) => item.href === activeTab);
  const suppressClickRef = useRef(false);
  const startRef = useRef<{ x: number; bounds: DOMRect; bar: HTMLElement } | null>(null);
  const [position, setPosition] = useState<number | null>(null);

  const getPosition = (x: number, bar: DOMRect) => {
    const count = NAVIGATION_ITEMS.length;
    return Math.max(0, Math.min(count - 1, ((x - bar.left) / bar.width) * count - 0.5));
  };

  const reset = () => {
    startRef.current = null;
    setPosition(null);
  };

  const onPointerDown = (event: PointerEvent<HTMLAnchorElement>) => {
    if (event.isPrimary) suppressClickRef.current = false;
    if (
      !event.isPrimary ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    const bar = event.currentTarget.parentElement;
    if (!bar) return;
    startRef.current = { x: event.clientX, bounds: bar.getBoundingClientRect(), bar };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: PointerEvent<HTMLAnchorElement>) => {
    if (!event.isPrimary || startRef.current === null) return;
    if (position === null && Math.abs(event.clientX - startRef.current.x) < 6) return;
    setPosition(getPosition(event.clientX, startRef.current.bounds));
  };

  const onPointerUp = (event: PointerEvent<HTMLAnchorElement>) => {
    if (!event.isPrimary || startRef.current === null) return;
    const { bounds, bar, x } = startRef.current;
    const outside = event.clientY < bounds.top - 16 || event.clientY > bounds.bottom + 16;
    // Keep ordinary taps native. After a drag, only activate the link under the finger.
    if (position !== null || Math.abs(event.clientX - x) >= 6 || outside) {
      suppressClickRef.current = true;
      if (!outside)
        bar.querySelectorAll('a')[Math.round(getPosition(event.clientX, bounds))]?.click();
    }
    reset();
  };

  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (suppressClickRef.current && event.detail > 0) event.preventDefault();
  };

  return {
    state: { activeTab, position: position ?? activeIndex, dragging: position !== null },
    functions: { onClick, onPointerDown, onPointerMove, onPointerUp, onLostPointerCapture: reset }
  };
};
