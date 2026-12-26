import {
  useFocusTrap,
  useHotkeys,
  useMediaQuery,
  useSize,
  useSwipe,
  useUnmount
} from '@siberiacancode/reactuse';
import { useRef, useState } from 'react';

import type { BookResponseDto } from '@/generated/api';

import { CARD_ANGLE, CARD_ANGLES, CENTER_RADIUS } from '../constants';

const MAX_SPEED = 0.32;
const DRAG_THRESHOLD = 7;

interface UseBookDeckParams {
  books: BookResponseDto[];
}

const shuffle = (count: number) => {
  const pool = Array.from({ length: count }, (_, index) => index);
  return Array.from(
    { length: Math.min(CARD_ANGLES.length, count) },
    () => pool.splice(Math.floor(Math.random() * pool.length), 1)[0]
  );
};

export const useBookDeck = ({ books }: UseBookDeckParams) => {
  const focus = useFocusTrap<HTMLDivElement>(false);
  const carousel = useSize<HTMLDivElement>();
  const { width } = carousel.watch();
  const scale = width ? Math.min(1.12, width / 440) : 1;
  const trackRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<Animation | null>(null);
  const motionRef = useRef({
    angle: 0,
    speed: 0,
    time: 0,
    distance: 0,
    dragging: false,
    suppressClick: false
  });
  const [offset, setOffset] = useState(0);
  const [cards, setCards] = useState<number[]>([]);
  const [selected, setSelected] = useState<number>();
  const [isMoving, setIsMoving] = useState(false);
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  useUnmount(() => animationRef.current?.cancel());

  const rotate = (angle: number) => {
    motionRef.current.angle = angle;
    if (trackRef.current) trackRef.current.style.transform = `rotate(${angle}deg)`;
  };

  const stop = () => {
    // All backs match. Keep the fractional turn so the deck never snaps to a card.
    const { angle } = motionRef.current;
    const rest = angle - Math.round(angle / CARD_ANGLE) * CARD_ANGLE;
    rotate(rest);
    setOffset(rest);
    setIsMoving(false);
  };

  const animate = (target: number, duration: number, onFinish?: () => void) => {
    const start = motionRef.current.angle;
    rotate(target);
    if (!trackRef.current || reducedMotion || duration === 0) {
      onFinish?.();
      return;
    }
    const animation = trackRef.current.animate(
      [{ transform: `rotate(${start}deg)` }, { transform: `rotate(${target}deg)` }],
      { duration, easing: 'cubic-bezier(.33333,1,.66667,1)' }
    );
    animationRef.current = animation;
    animation.onfinish = () => {
      if (animationRef.current !== animation) return;
      animationRef.current = null;
      onFinish?.();
    };
  };

  const dismiss = () => {
    if (selected === undefined) return;
    animationRef.current?.cancel();
    animationRef.current = null;
    focus.disable();
    setSelected(undefined);
    setIsMoving(true);
    animate(offset, 350, stop);
  };

  useHotkeys('Escape', dismiss, { enabled: selected !== undefined });

  const drag = (distance: number, time: number) => {
    const motion = motionRef.current;
    if (!motion.dragging) {
      motion.dragging = true;
      animationRef.current?.cancel();
      animationRef.current = null;
      motion.suppressClick = true;
      setIsMoving(true);
      focus.disable();
      setSelected(undefined);
      setCards(shuffle(books.length));
    }
    const delta = ((motion.distance - distance) * 180) / (Math.PI * CENTER_RADIUS * scale);
    if (!delta) return;
    const elapsed = Math.max(8, time - motion.time);
    const speed = Math.max(-MAX_SPEED, Math.min(MAX_SPEED, delta / elapsed));
    motion.speed = motion.distance && elapsed < 80 ? motion.speed * 0.4 + speed * 0.6 : speed;
    motion.distance = distance;
    motion.time = time;
    rotate(motion.angle + delta);
  };

  useSwipe(carousel.ref, {
    threshold: DRAG_THRESHOLD,
    onStart: (_, event) => {
      const motion = motionRef.current;
      motion.suppressClick = !!animationRef.current;
      if (animationRef.current && trackRef.current && selected === undefined) {
        const matrix = new DOMMatrixReadOnly(getComputedStyle(trackRef.current).transform);
        animationRef.current.cancel();
        animationRef.current = null;
        motion.angle = (Math.atan2(matrix.b, matrix.a) * 180) / Math.PI;
        stop();
      }
      motion.distance = 0;
      motion.speed = 0;
      motion.time = event.timeStamp;
    },
    onMove: ({ direction, lengthX }, event) => {
      if (motionRef.current.dragging || direction === 'left' || direction === 'right')
        drag(lengthX, event.timeStamp);
    },
    onEnd: ({ direction, lengthX }, event) => {
      const motion = motionRef.current;
      const cancelled = event.type.endsWith('cancel');
      if (!cancelled && (motion.dragging || direction === 'left' || direction === 'right'))
        drag(lengthX, event.timeStamp);
      if (!motion.dragging) {
        if (!cancelled && direction === 'none' && selected !== undefined) {
          motion.suppressClick = true;
          dismiss();
        }
        return;
      }
      motion.dragging = false;
      if (
        cancelled ||
        reducedMotion ||
        event.timeStamp - motion.time > 80 ||
        Math.abs(motion.speed) < 0.005
      ) {
        stop();
        return;
      }
      // Cubic ease-out starts at three times the average angular speed.
      const duration = 1800 * Math.sqrt(Math.abs(motion.speed) / MAX_SPEED);
      animate(motion.angle + (motion.speed * duration) / 3, duration, stop);
    }
  });

  const select = (index: number, detail: number) => {
    if (detail && motionRef.current.suppressClick) return;
    focus.enable();
    setSelected(index);
    animate(-CARD_ANGLES[index], 600);
  };

  return {
    state: {
      scale,
      height: 84 + (width > 570 ? 310 : 280) * scale,
      book: selected === undefined ? undefined : books[cards[selected % cards.length]],
      selected,
      offset,
      isMoving,
      canChoose: !!cards.length && !isMoving && selected === undefined,
      visibleAngle: (Math.asin(width / (2 * CENTER_RADIUS * scale)) * 180) / Math.PI
    },
    functions: { select, dismiss },
    refs: { trackRef, deck: focus.ref, carousel: carousel.ref }
  };
};
