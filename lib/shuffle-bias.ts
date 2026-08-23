/**
 * Measuring the difference between Fisher-Yates and the shuffle people write
 * by accident.
 *
 * The two loops differ in one character's worth of intent: Fisher-Yates draws
 * `j` from `0…i`, the naive version draws from `0…n−1` every time. Both look
 * equally random. Only one is.
 *
 * The test is where a single card ends up. Start from a sorted deck, shuffle,
 * and record the final index of the card that began at index 0. Over enough
 * trials a uniform shuffle sends it to each index equally often, so dividing
 * by that expectation puts a correct shuffle flat at 1.00 and makes any bias a
 * departure from level ground.
 */

import { mulberry32 } from "@/lib/fisher-yates";

export type BiasMeasurement = {
	/** Observed frequency ÷ uniform expectation, by final index. 1 is correct. */
	fisherYates: number[];
	naive: number[];
	trials: number;
};

function measure(
	trials: number,
	seed: number,
	size: number,
	/** True for Fisher-Yates' shrinking range, false for the naive full range. */
	shrinking: boolean,
): number[] {
	const random = mulberry32(seed);
	const counts = new Array<number>(size).fill(0);
	const deck = new Int32Array(size);

	for (let trial = 0; trial < trials; trial++) {
		for (let k = 0; k < size; k++) deck[k] = k;

		for (let i = size - 1; i > 0; i--) {
			const j = Math.floor(random() * (shrinking ? i + 1 : size));
			const held = deck[i];
			deck[i] = deck[j];
			deck[j] = held;
		}

		counts[deck.indexOf(0)] += 1;
	}

	// Uniform expectation is trials / size, so scale to a ratio against it.
	return counts.map((count) => (count * size) / trials);
}

/**
 * 20,000 trials leaves Fisher-Yates flat to within 3.5% — enough to read as
 * level — for about 5ms. An order of magnitude fewer is visibly ragged, which
 * would undercut the whole comparison.
 */
export const TRIALS = 20_000;

export function measureBias(
	size: number,
	seed: number,
	trials = TRIALS,
): BiasMeasurement {
	return {
		// Both variants run the same seed, so the comparison is like for like.
		fisherYates: measure(trials, seed, size, true),
		naive: measure(trials, seed, size, false),
		trials,
	};
}
