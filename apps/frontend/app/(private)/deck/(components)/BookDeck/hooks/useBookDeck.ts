import { useMediaQuery, useSwipe, useUnmount } from '@siberiacancode/reactuse';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';

import type { BookResponseDto } from '@/generated/api';

import { ROUTES } from '@/src/utils/constants';

import { shuffleBooks } from '../../../(helpers)';

export const useBookDeck = (books: BookResponseDto[]) => {
  const router = useRouter();
  const [order, setOrder] = useState(books.map((book) => book.id));
  const [index, setIndex] = useState(0);
  const book = books.find((item) => item.id === order[index]);
  const faceRef = useRef<HTMLDivElement>(null);
  const stackRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<Animation | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  useUnmount(() => animationRef.current?.cancel());

  const animate = (frames: Keyframe[], duration: number, complete: () => void) => {
    if (animationRef.current) return;
    if (reducedMotion || !faceRef.current) {
      complete();
      return;
    }
    setIsAnimating(true);
    const animation = faceRef.current.animate(frames, { duration, easing: 'ease-in-out' });
    animationRef.current = animation;
    animation.onfinish = () => {
      animationRef.current = null;
      setIsAnimating(false);
      complete();
    };
  };

  const dismiss = (direction: 'left' | 'right', offset: number) => {
    if (!book) return;
    const sign = direction === 'left' ? -1 : 1;
    animate(
      [
        { transform: `translateX(${offset}px) rotate(${offset / 18}deg)`, opacity: 1 },
        { transform: `translateX(${sign * 125}%) rotate(${sign * 22}deg)`, opacity: 0 }
      ],
      200,
      () => {
        if (direction === 'left') setIndex(index + 1);
        else router.push(ROUTES.BOOK(book.id));
      }
    );
  };

  const skip = () => dismiss('left', 0);
  const deal = () => {
    const deck = shuffleBooks(books);
    if (deck.length > 1 && deck[0].id === book?.id) {
      const target = 1 + Math.floor(Math.random() * (deck.length - 1));
      [deck[0], deck[target]] = [deck[target], deck[0]];
    }
    setOrder(deck.map((item) => item.id));
    setIndex(0);
  };
  const shuffle = () => {
    if (animationRef.current) return;
    if (!reducedMotion) {
      stackRef.current?.animate(
        [
          { transform: 'none' },
          { transform: 'translateX(24%) rotate(9deg)' },
          { transform: 'none' }
        ],
        { duration: 380, easing: 'ease-in-out' }
      );
    }
    animate(
      [
        { transform: 'none' },
        { transform: 'translateX(-32%) rotate(-12deg) scale(.96)' },
        { transform: 'translateX(6%) rotate(3deg) scale(.91)', opacity: 0.5 },
        { transform: 'none', opacity: 0 }
      ],
      380,
      deal
    );
  };

  const swipe = useSwipe<HTMLDivElement>({
    threshold: 65,
    onEnd: (snapshot, event) => {
      if (!book || event.type.endsWith('cancel')) return;
      if (snapshot.direction === 'left' || snapshot.direction === 'right')
        dismiss(snapshot.direction, -snapshot.lengthX);
    }
  });
  const offset = swipe.swiping && !isAnimating ? -swipe.watch().lengthX : 0;

  return {
    state: { book, index, offset, isAnimating },
    functions: { skip, shuffle },
    refs: { card: swipe.ref, faceRef, stackRef }
  };
};
