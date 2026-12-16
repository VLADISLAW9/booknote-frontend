import { useMediaQuery, useSwipe, useUnmount } from '@siberiacancode/reactuse';
import { useRef, useState } from 'react';

import type { BookResponseDto } from '@/generated/api';

import { CARD_ANGLE } from '../constants';

const SPIN_STEPS = 16;

interface UseBookDeckParams {
  books: BookResponseDto[];
}

export const useBookDeck = ({ books }: UseBookDeckParams) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<Animation | null>(null);
  const [book, setBook] = useState<BookResponseDto>();
  const [isSpinning, setIsSpinning] = useState(false);
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  useUnmount(() => animationRef.current?.cancel());

  const spin = (direction = 1) => {
    if (animationRef.current) return;
    const selected = books[Math.floor(Math.random() * books.length)];
    if (!selected) return;
    if (reducedMotion || !trackRef.current) {
      setBook(selected);
      return;
    }

    setBook(undefined);
    setIsSpinning(true);
    const animation = trackRef.current.animate(
      [
        { transform: 'rotate(0deg)' },
        { transform: `rotate(${direction * SPIN_STEPS * CARD_ANGLE}deg)` }
      ],
      { duration: 2300, easing: 'cubic-bezier(.12,.68,.12,1)' }
    );
    animationRef.current = animation;
    animation.onfinish = () => {
      animationRef.current = null;
      setBook(selected);
      setIsSpinning(false);
    };
  };

  const swipe = useSwipe<HTMLDivElement>({
    threshold: 45,
    onEnd: (snapshot, event) => {
      if (event.type.endsWith('cancel')) return;
      if (snapshot.direction === 'left') spin(-1);
      if (snapshot.direction === 'right') spin(1);
    }
  });

  return {
    state: { book, isSpinning },
    functions: { spin },
    refs: { trackRef, carousel: swipe.ref }
  };
};
