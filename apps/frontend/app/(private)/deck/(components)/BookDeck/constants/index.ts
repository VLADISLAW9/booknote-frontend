const CARD_COUNT = 34;
export const CARD_ANGLE = 360 / CARD_COUNT;
export const CARD_ANGLES = Array.from(
  { length: CARD_COUNT },
  (_, index) => (index - CARD_COUNT / 2) * CARD_ANGLE
);
export const CARD_RADIUS = 900;
export const CARD_HEIGHT = 200;
export const CENTER_RADIUS = CARD_RADIUS - CARD_HEIGHT / 2;
