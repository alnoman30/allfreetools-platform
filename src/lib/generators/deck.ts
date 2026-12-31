/** A deck of cards that is gone through once before a card comes back. */

export interface Deck {
  /** Positions in the list, in the order they come up. */
  order: readonly number[];
  at: number;
}

/** Puts the numbers from 0 up to `count` in a random order, each order as likely as the next. */
export function shuffled(count: number, below: (limit: number) => number): number[] {
  const order = Array.from({ length: count }, (_, index) => index);
  for (let left = count - 1; left > 0; left--) {
    const pick = below(left + 1);
    [order[left], order[pick]] = [order[pick], order[left]];
  }
  return order;
}

export const newDeck = (count: number, below: (limit: number) => number): Deck => ({ order: shuffled(count, below), at: 0 });

/** The next card. After the last one the deck is shuffled, and the card that was just shown does not come first. */
export function nextCard(deck: Deck, below: (limit: number) => number): Deck {
  if (deck.at + 1 < deck.order.length) return { ...deck, at: deck.at + 1 };
  const last = deck.order[deck.at];
  const order = shuffled(deck.order.length, below);
  if (order.length > 1 && order[0] === last) order.push(order.shift()!);
  return { order, at: 0 };
}

export const lastCard = (deck: Deck): Deck => ({ ...deck, at: Math.max(0, deck.at - 1) });

/** Picks a number of different things. */
export function pickSome<T>(things: readonly T[], count: number, below: (limit: number) => number): T[] {
  return shuffled(things.length, below)
    .slice(0, count)
    .map((at) => things[at]);
}
