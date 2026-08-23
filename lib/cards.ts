/**
 * The deck every visualiser plays with: nine cards of spades, ranks 2 to 10.
 *
 * Nine is enough for a partition to have interesting structure and few enough
 * that a whole run stays scrubbable by hand.
 */

export type Card = {
	id: string;
	rank: number;
};

const RANKS = [2, 3, 4, 5, 6, 7, 8, 9, 10];

/** Deliberately unsorted, and fixed so server and client render the same deck. */
const INITIAL_ORDER = [7, 2, 9, 4, 10, 3, 8, 5, 6];

export function cardId(rank: number): string {
	return `spade-${rank}`;
}

export function cardName(card: Card): string {
	return `♠${card.rank}`;
}

export function createDeck(): Card[] {
	return INITIAL_ORDER.map((rank) => ({ id: cardId(rank), rank }));
}

export function sortedDeck(): Card[] {
	return RANKS.map((rank) => ({ id: cardId(rank), rank }));
}

export function isSorted(cards: Card[]): boolean {
	return cards.every((card, i) => i === 0 || cards[i - 1].rank <= card.rank);
}

/**
 * Rejection-sampled Fisher-Yates: uniform over every ordering *except* the
 * sorted one, which it retries away so the Scramble button never hands back a
 * deck that looks unshuffled.
 *
 * That rejection makes it deliberately non-uniform — hence `scramble`, not
 * `shuffle`. Do not reach for this when the point is an unbiased shuffle;
 * `lib/fisher-yates.ts` has the honest loop.
 */
export function scramble(cards: Card[]): Card[] {
	const next = [...cards];
	for (let attempt = 0; attempt < 10; attempt++) {
		for (let i = next.length - 1; i > 0; i--) {
			const j = Math.floor(Math.random() * (i + 1));
			[next[i], next[j]] = [next[j], next[i]];
		}
		if (!isSorted(next)) break;
	}
	return next;
}
