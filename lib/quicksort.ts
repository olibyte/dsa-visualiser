/**
 * Quicksort instrumented for visualisation.
 *
 * `buildSteps` runs a Lomuto-partition quicksort over a deck and records a
 * snapshot after every meaningful operation. The UI then plays the snapshots
 * back, so the animation is deterministic and can be scrubbed in both
 * directions without re-running the algorithm.
 */

import { type Card, cardName } from "@/lib/cards";
import type { BaseStep, PseudoLine } from "@/lib/visualiser";

export type PseudoLineId =
	| "qs-sig"
	| "qs-guard"
	| "qs-partition"
	| "qs-left"
	| "qs-right"
	| "p-sig"
	| "p-pivot"
	| "p-for"
	| "p-if"
	| "p-swap"
	| "p-place"
	| "p-return";

/**
 * The algorithm as the visualiser narrates it. A few lines fold two statements
 * together (`pivot ← A[hi];  i ← lo`) so that every line maps onto exactly one
 * step of the animation.
 */
export const PSEUDOCODE: PseudoLine<PseudoLineId>[] = [
	{
		id: "qs-sig",
		fn: "quicksort",
		text: "quicksort(lo, hi)",
		indent: 0,
		isSignature: true,
	},
	{ id: "qs-guard", fn: "quicksort", text: "if lo ≥ hi: return", indent: 1 },
	{
		id: "qs-partition",
		fn: "quicksort",
		text: "p ← partition(lo, hi)",
		indent: 1,
	},
	{ id: "qs-left", fn: "quicksort", text: "quicksort(lo, p − 1)", indent: 1 },
	{ id: "qs-right", fn: "quicksort", text: "quicksort(p + 1, hi)", indent: 1 },
	{
		id: "p-sig",
		fn: "partition",
		text: "partition(lo, hi)",
		indent: 0,
		isSignature: true,
	},
	{ id: "p-pivot", fn: "partition", text: "pivot ← A[hi];  i ← lo", indent: 1 },
	{ id: "p-for", fn: "partition", text: "for j ← lo to hi − 1", indent: 1 },
	{ id: "p-if", fn: "partition", text: "if A[j] < pivot", indent: 2 },
	{
		id: "p-swap",
		fn: "partition",
		text: "swap A[i], A[j];  i ← i + 1",
		indent: 3,
	},
	{ id: "p-place", fn: "partition", text: "swap A[i], A[hi]", indent: 1 },
	{ id: "p-return", fn: "partition", text: "return i", indent: 1 },
];

export type StackFrame = {
	id: string;
	kind: "quicksort" | "partition";
	label: string;
	/** Extra context shown beside the frame, e.g. the pivot it chose. */
	detail: string | null;
	/** The pseudocode line this frame is parked on. */
	line: PseudoLineId;
};

export type StepKind =
	| "call"
	| "base"
	| "pivot"
	| "compare"
	| "swap"
	| "keep"
	| "place"
	| "return"
	| "done";

/** `line` is the top frame's line, `range` its `lo`/`hi` slice. */
export type Step = BaseStep<StepKind, PseudoLineId> & {
	/** Bottom of the stack first. */
	stack: StackFrame[];
	pivot: number | null;
	/** The index being compared against the pivot (`j`). */
	compare: number | null;
	/** First position of the "not smaller than pivot" group (`i`). */
	boundary: number | null;
	swapping: [number, number] | null;
};

export function buildSteps(initial: Card[]): Step[] {
	const cards = [...initial];
	const steps: Step[] = [];
	const stack: StackFrame[] = [];
	const settled = new Array<boolean>(cards.length).fill(false);
	let nextFrameId = 0;

	const record = (
		kind: StepKind,
		message: string,
		extra: Partial<Step> = {},
	) => {
		const top = stack[stack.length - 1];
		steps.push({
			kind,
			message,
			line: top ? top.line : null,
			order: cards.map((card) => card.id),
			stack: stack.map((frame) => ({ ...frame })),
			settled: [...settled],
			range: null,
			pivot: null,
			compare: null,
			boundary: null,
			swapping: null,
			...extra,
		});
	};

	const swap = (a: number, b: number) => {
		[cards[a], cards[b]] = [cards[b], cards[a]];
	};

	const partition = (lo: number, hi: number): number => {
		const frame: StackFrame = {
			id: `frame-${nextFrameId++}`,
			kind: "partition",
			label: `partition(${lo}, ${hi})`,
			detail: null,
			line: "p-pivot",
		};
		stack.push(frame);

		const pivot = cards[hi];
		frame.detail = `pivot ${cardName(pivot)}`;
		record(
			"pivot",
			`Take the last card, ${cardName(pivot)}, as the pivot. The boundary i starts at ${lo}.`,
			{
				range: [lo, hi],
				pivot: hi,
				boundary: lo,
			},
		);

		let boundary = lo;
		for (let j = lo; j < hi; j++) {
			frame.line = "p-if";
			record(
				"compare",
				`Is ${cardName(cards[j])} smaller than ${cardName(pivot)}?`,
				{
					range: [lo, hi],
					pivot: hi,
					compare: j,
					boundary,
				},
			);

			if (cards[j].rank < pivot.rank) {
				frame.line = "p-swap";
				if (boundary === j) {
					record(
						"keep",
						`Yes — ${cardName(cards[j])} is already on the low side, so i just moves up.`,
						{
							range: [lo, hi],
							pivot: hi,
							compare: j,
							boundary,
						},
					);
				} else {
					const moved = cards[j];
					swap(boundary, j);
					record("swap", `Yes — swap ${cardName(moved)} onto the low side.`, {
						range: [lo, hi],
						pivot: hi,
						compare: boundary,
						boundary,
						swapping: [boundary, j],
					});
				}
				boundary += 1;
			} else {
				// Still sitting on the `if`: the condition was false, so nothing runs.
				record("keep", `No — ${cardName(cards[j])} stays on the high side.`, {
					range: [lo, hi],
					pivot: hi,
					compare: j,
					boundary,
				});
			}
		}

		frame.line = "p-place";
		const swapped = boundary !== hi;
		if (swapped) swap(boundary, hi);
		settled[boundary] = true;
		record(
			"place",
			`Everything left of index ${boundary} is smaller, so ${cardName(pivot)} belongs there.`,
			{
				range: [lo, hi],
				pivot: boundary,
				boundary,
				swapping: swapped ? [boundary, hi] : null,
			},
		);

		frame.line = "p-return";
		record("return", `partition returns ${boundary}.`, {
			range: [lo, hi],
			pivot: boundary,
		});
		stack.pop();
		return boundary;
	};

	const quicksort = (lo: number, hi: number) => {
		const frame: StackFrame = {
			id: `frame-${nextFrameId++}`,
			kind: "quicksort",
			label: `quicksort(${lo}, ${hi})`,
			detail: null,
			line: "qs-guard",
		};
		stack.push(frame);

		// Base cases enter and leave on the guard line, so they take one step.
		if (lo > hi) {
			record(
				"base",
				`quicksort(${lo}, ${hi}) — the range is empty, so it returns straight away.`,
			);
			stack.pop();
			return;
		}
		if (lo === hi) {
			settled[lo] = true;
			record(
				"base",
				`quicksort(${lo}, ${hi}) — one card is trivially sorted, so it returns.`,
				{
					range: [lo, hi],
				},
			);
			stack.pop();
			return;
		}

		record("call", `lo < hi, so indices ${lo} to ${hi} still need sorting.`, {
			range: [lo, hi],
		});

		frame.line = "qs-partition";
		const p = partition(lo, hi);
		frame.detail = `pivot settled at ${p}`;

		frame.line = "qs-left";
		quicksort(lo, p - 1);

		frame.line = "qs-right";
		quicksort(p + 1, hi);

		record(
			"return",
			`Both halves are sorted, so quicksort(${lo}, ${hi}) is done.`,
			{
				range: [lo, hi],
			},
		);
		stack.pop();
	};

	quicksort(0, cards.length - 1);
	settled.fill(true);
	record(
		"done",
		"Sorted — the call stack is empty and every card is in place.",
	);

	return steps;
}
