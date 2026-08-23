/**
 * The contract between an instrumented algorithm and the playback UI.
 *
 * Each algorithm records a snapshot after every meaningful operation and the
 * player walks the array. Anything the shared table, pseudocode panel or
 * controls need lives on `BaseStep`; everything else an algorithm wants to
 * narrate it adds itself, and the player never reads it.
 */

export type BaseStep<Kind extends string, Line extends string> = {
	kind: Kind;
	/** The pseudocode line executing now. */
	line: Line | null;
	/** Card ids, left to right, after this step's mutation. */
	order: string[];
	/** Positions holding a card that will never move again. */
	settled: boolean[];
	/** The slice of the table currently in play. */
	range: [number, number] | null;
	message: string;
};

export type PseudoLine<Id extends string = string> = {
	id: Id;
	/** Groups lines into columns — one per function in the algorithm. */
	fn: string;
	text: string;
	indent: number;
	/** Function headers label a block rather than executing. */
	isSignature?: boolean;
};

/**
 * What the card table draws for one step. Both algorithms map onto the same
 * three roles: an anchor slot the step is built around (quicksort's pivot,
 * Fisher-Yates' cursor), a slot under inspection (`j` in both), and a pair
 * mid-swap.
 */
export type TableView = {
	order: string[];
	settled: boolean[];
	range: [number, number] | null;
	anchor: number | null;
	focus: number | null;
	swapping: [number, number] | null;
};

/** A named pointer drawn under the slot it points at, e.g. `i`. */
export type SlotMarker = {
	label: string;
	index: number | null;
	className: string;
};
