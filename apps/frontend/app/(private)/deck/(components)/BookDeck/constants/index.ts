const CARD_COUNT = 24;
export const CARD_ANGLE = 360 / CARD_COUNT;
export const CARD_ANGLES = Array.from({ length: CARD_COUNT }, (_, index) => index * CARD_ANGLE);
