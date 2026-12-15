import type { BookResponseDto } from '@/generated/api';

export const shuffleBooks = (books: BookResponseDto[]) => {
  const deck = [...books];
  for (let index = deck.length - 1; index > 0; index--) {
    const target = Math.floor(Math.random() * (index + 1));
    [deck[index], deck[target]] = [deck[target], deck[index]];
  }
  return deck;
};
