/**
 * Fisher-Yates instrumented for visualisation.
 *
 * The algorithm walks a cursor `i` from the back of the deck to the front and,
 * at each stop, swaps the card at `i` with one drawn from `0…i` inclusive.
 * Everything right of `i` is finished and never moves again, so the draw range
 * shrinks by one every iteration — that shrinking is the whole idea, and the
 * reason the shuffle is uniform.
 *
 * `buildSteps` records a snapshot after every meaningful operation, exactly as
 * quicksort does. Randomness is consumed once here, at build time, and baked
 * into the snapshots; playback stays a pure array walk that scrubs in both
 * directions. The seed is explicit so that the same deal can be replayed, and
 * so that a deal can be handed to someone else.
 */

import { type Card, cardName } from "@/lib/cards";
import type { BaseStep, PseudoLine } from "@/lib/visualiser";

export type PseudoLineId = "fy-sig" | "fy-for" | "fy-roll" | "fy-swap";

export const PSEUDOCODE: PseudoLine<PseudoLineId>[] = [
	{
		id: "fy-sig",
		fn: "shuffle",
		text: "shuffle(A)",
		indent: 0,
		isSignature: true,
	},
	{ id: "fy-for", fn: "shuffle", text: "for i ← n − 1 down to 1", indent: 1 },
	{
		id: "fy-roll",
		fn: "shuffle",
		text: "j ← random integer, 0 ≤ j ≤ i",
		indent: 2,
	},
	{ id: "fy-swap", fn: "shuffle", text: "swap A[i], A[j]", indent: 2 },
];

export type StepKind = "cursor" | "roll" | "swap" | "self" | "done";

export type Draw = {
	/** Stable key for the log row. */
	id: string;
	i: number;
	j: number;
	/** The card drawn out of the range, which ends up at `i`. */
	drawn: string;
	/** The card that was sitting at `i`, which drops back to `j`. */
	displaced: string;
};

/** `range` is the draw window `[0, i]`. */
export type Step = BaseStep<StepKind, PseudoLineId> & {
	/** The slot being filled (`i`). */
	cursor: number | null;
	/** The slot chance picked (`j`), once it has been drawn. */
	draw: number | null;
	swapping: [number, number] | null;
	/** Every draw made so far; the last one is the live row. */
	log: Draw[];
};

/**
 * mulberry32 — a 32-bit PRNG small enough to read in one sitting and good
 * enough that the histograms in the bias demo are not measuring its flaws.
 * `Math.random()` would do the shuffling just as well, but it cannot be
 * replayed, and replay is half the point of this page.
 */
export function mulberry32(a: number): () => number {
	return () => {
		a |= 0;
		a = (a + 0x6d2b79f5) | 0;
		let t = Math.imul(a ^ (a >>> 15), 1 | a);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

/**
 * A fresh seed for a new deal. Call this from an event handler only — drawing
 * one while rendering would make the server and client disagree.
 */
export function randomSeed(): number {
	return Math.floor(Math.random() * 1_000_000);
}

export function buildSteps(initial: Card[], seed: number): Step[] {
	const cards = [...initial];
	const random = mulberry32(seed);
	const steps: Step[] = [];
	const settled = new Array<boolean>(cards.length).fill(false);
	const log: Draw[] = [];

	const record = (
		kind: StepKind,
		line: PseudoLineId | null,
		message: string,
		extra: Partial<Step> = {},
	) => {
		steps.push({
			kind,
			line,
			message,
			order: cards.map((card) => card.id),
			settled: [...settled],
			range: null,
			cursor: null,
			draw: null,
			swapping: null,
			log: log.map((entry) => ({ ...entry })),
			...extra,
		});
	};

	for (let i = cards.length - 1; i > 0; i--) {
		record(
			"cursor",
			"fy-for",
			`Slot ${i} is next to fill. Its card comes from indices 0 to ${i} — ${i + 1} candidates, and slot ${i} is one of them.`,
			{ range: [0, i], cursor: i },
		);

		const j = Math.floor(random() * (i + 1));
		const drawn = cards[j];
		const displaced = cards[i];
		log.push({
			id: `draw-${i}`,
			i,
			j,
			drawn: cardName(drawn),
			displaced: cardName(displaced),
		});

		record(
			"roll",
			"fy-roll",
			`The draw lands on j = ${j}: ${cardName(drawn)}. Nothing outside the range could have been picked.`,
			{ range: [0, i], cursor: i, draw: j },
		);

		// Whatever ends up at `i` is final, so the settled suffix grows by one.
		settled[i] = true;

		if (j === i) {
			record(
				"self",
				"fy-swap",
				`j came back equal to i, so ${cardName(drawn)} swaps with itself and stays put. This looks like a bug and is not one: if slot ${i} could never keep its own card, the shuffle would not be uniform.`,
				{ range: [0, i], cursor: i, draw: j },
			);
		} else {
			[cards[i], cards[j]] = [cards[j], cards[i]];
			record(
				"swap",
				"fy-swap",
				`Swap them: ${cardName(drawn)} takes slot ${i} and settles, while ${cardName(displaced)} drops back to slot ${j} and stays in play.`,
				{ range: [0, i], cursor: i, draw: j, swapping: [i, j] },
			);
		}
	}

	// Slot 0 was never drawn for: by the time the cursor passes it, it is the
	// only card left, so it settles by elimination.
	settled.fill(true);
	record(
		"done",
		null,
		`Shuffled in ${cards.length - 1} draws. Slot 0 needed none — once every other slot is filled, one card is left and it has nowhere else to go.`,
	);

	return steps;
}
